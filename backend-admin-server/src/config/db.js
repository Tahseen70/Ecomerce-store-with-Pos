const mongoose = require("mongoose");

let memoryServer = null;

const connectDB = async () => {
  try {
    let uri = process.env.MONGO_URI;

    if (process.env.USE_IN_MEMORY_DB === "true" || uri === "memory") {
      try {
        const { MongoMemoryReplSet } = require("mongodb-memory-server");
        memoryServer = await MongoMemoryReplSet.create({
          replSet: { count: 1, storageEngine: "wiredTiger" },
        });
        uri = memoryServer.getUri();
        console.log("Using in-memory MongoDB ReplicaSet for dev/testing");
      } catch (memErr) {
        const { MongoMemoryServer } = require("mongodb-memory-server");
        memoryServer = await MongoMemoryServer.create();
        uri = memoryServer.getUri();
        console.log("Using in-memory MongoDB Server:", memErr.message);
      }
    }

    await mongoose.connect(uri, {
      autoIndex: true,
      serverSelectionTimeoutMS: 5000,
    });

    console.log("MongoDB connected");
    await mongoose.connection.syncIndexes();
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  }
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
  }
};

module.exports = { connectDB, disconnectDB };
