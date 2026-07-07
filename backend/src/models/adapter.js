import { isMysqlConnected, getSequelize } from '../config/db.js';

export const createUnifiedAdapter = (modelName, getSequelizeModel, jsonCollection) => {
  let sqlModelInstance = null;
  const getSQLModel = () => {
    if (!isMysqlConnected()) return null;
    if (sqlModelInstance) return sqlModelInstance;
    const sequelize = getSequelize();
    if (sequelize && sequelize.models[modelName]) {
      sqlModelInstance = sequelize.models[modelName];
      return sqlModelInstance;
    }
    sqlModelInstance = getSequelizeModel();
    return sqlModelInstance;
  };

  return {
    initSQLModel: () => {
      getSQLModel();
    },
    find: async (query = {}, sort = null) => {
      if (isMysqlConnected()) {
        const sqlModel = getSQLModel();
        const options = { where: query || {} };
        if (sort) {
          const order = [];
          for (const key in sort) {
            order.push([key, sort[key] === -1 ? 'DESC' : 'ASC']);
          }
          options.order = order;
        }
        const records = await sqlModel.findAll(options);
        return records.map(r => {
          const plain = r.toJSON();
          // Automatically parse serialized JSON fields for Orders/POs
          if (plain.items && typeof plain.items === 'string') {
            try { plain.items = JSON.parse(plain.items); } catch (e) {}
          }
          return plain;
        });
      } else {
        // Fallback to JSON DB
        const items = await jsonCollection.find(query);
        if (sort) {
          return items.sort((a, b) => {
            const key = Object.keys(sort)[0];
            const valA = a[key];
            const valB = b[key];
            if (valA instanceof Date || (!isNaN(Date.parse(valA)) && isNaN(valA))) {
              const dateA = new Date(valA);
              const dateB = new Date(valB);
              return sort[key] === -1 ? dateB - dateA : dateA - dateB;
            }
            if (typeof valA === 'number') {
              return sort[key] === -1 ? valB - valA : valA - valB;
            }
            return sort[key] === -1 
              ? String(valB).localeCompare(String(valA)) 
              : String(valA).localeCompare(String(valB));
          });
        }
        return items;
      }
    },

    findOne: async (query = {}) => {
      if (isMysqlConnected()) {
        const sqlModel = getSQLModel();
        const record = await sqlModel.findOne({ where: query || {} });
        if (!record) return null;
        const plain = record.toJSON();
        if (plain.items && typeof plain.items === 'string') {
          try { plain.items = JSON.parse(plain.items); } catch (e) {}
        }
        return plain;
      } else {
        return jsonCollection.findOne(query);
      }
    },

    findById: async (id) => {
      if (isMysqlConnected()) {
        if (!id) return null;
        const sqlModel = getSQLModel();
        const record = await sqlModel.findByPk(id);
        if (!record) return null;
        const plain = record.toJSON();
        if (plain.items && typeof plain.items === 'string') {
          try { plain.items = JSON.parse(plain.items); } catch (e) {}
        }
        return plain;
      } else {
        return jsonCollection.findById(id);
      }
    },

    create: async (data = {}) => {
      // Serialize items if array to store in text/varchar database field
      const preparedData = { ...data };
      if (preparedData.items && Array.isArray(preparedData.items)) {
        preparedData.items = JSON.stringify(preparedData.items);
      }

      if (isMysqlConnected()) {
        const sqlModel = getSQLModel();
        const record = await sqlModel.create(preparedData);
        const plain = record.toJSON();
        if (plain.items && typeof plain.items === 'string') {
          try { plain.items = JSON.parse(plain.items); } catch (e) {}
        }
        return plain;
      } else {
        // Fallback to JSON DB
        // JSON collection does its own _write and generates _id
        // Let's ensure the array format is preserved for JSON Db
        if (typeof preparedData.items === 'string') {
          try { preparedData.items = JSON.parse(preparedData.items); } catch (e) {}
        }
        return jsonCollection.create(preparedData);
      }
    },

    findByIdAndUpdate: async (id, update = {}, options = {}) => {
      if (isMysqlConnected()) {
        if (!id) return null;
        const sqlModel = getSQLModel();
        const record = await sqlModel.findByPk(id);
        if (!record) return null;

        let updateData = update;
        let incData = null;
        if (update.$set) updateData = update.$set;
        if (update.$inc) incData = update.$inc;

        if (updateData) {
          for (const key in updateData) {
            if (key !== '$set' && key !== '$inc') {
              let val = updateData[key];
              if (key === 'items' && Array.isArray(val)) {
                val = JSON.stringify(val);
              }
              record[key] = val;
            }
          }
        }

        if (incData) {
          for (const key in incData) {
            record[key] = Number(record[key] || 0) + Number(incData[key]);
          }
        }

        await record.save();
        const plain = record.toJSON();
        if (plain.items && typeof plain.items === 'string') {
          try { plain.items = JSON.parse(plain.items); } catch (e) {}
        }
        return plain;
      } else {
        return jsonCollection.findByIdAndUpdate(id, update, options);
      }
    },

    updateOne: async (query = {}, update = {}) => {
      if (isMysqlConnected()) {
        const sqlModel = getSQLModel();
        const record = await sqlModel.findOne({ where: query || {} });
        if (!record) return { nModified: 0 };

        let updateData = update;
        let incData = null;
        if (update.$set) updateData = update.$set;
        if (update.$inc) incData = update.$inc;

        if (updateData) {
          for (const key in updateData) {
            if (key !== '$set' && key !== '$inc') {
              let val = updateData[key];
              if (key === 'items' && Array.isArray(val)) {
                val = JSON.stringify(val);
              }
              record[key] = val;
            }
          }
        }

        if (incData) {
          for (const key in incData) {
            record[key] = Number(record[key] || 0) + Number(incData[key]);
          }
        }

        await record.save();
        return { nModified: 1 };
      } else {
        return jsonCollection.updateOne(query, update);
      }
    },

    deleteOne: async (query = {}) => {
      if (isMysqlConnected()) {
        const sqlModel = getSQLModel();
        const count = await sqlModel.destroy({ where: query || {} });
        return { deletedCount: count };
      } else {
        return jsonCollection.deleteOne(query);
      }
    },

    countDocuments: async (query = {}) => {
      if (isMysqlConnected()) {
        const sqlModel = getSQLModel();
        return sqlModel.count({ where: query || {} });
      } else {
        return jsonCollection.countDocuments(query);
      }
    }
  };
};
