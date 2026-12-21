const { Server } = require("socket.io");
const { verifyTokenForRole } = require("./jwt");

let io = null;

const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
    },
  });

  // Optional auth handshake — allows public storefront guests to listen for catalog updates
  // while authenticating staff/customers if a token is provided.
  io.use((socket, next) => {
    const { token, clientType } = socket.handshake.auth || {};
    if (token) {
      const decoded = verifyTokenForRole(token, clientType || "staff");
      if (decoded) {
        socket.userId = decoded.id;
        socket.role = decoded.role || "CUSTOMER";
        socket.clientType = clientType || "staff";
      }
    } else {
      socket.role = "GUEST";
      socket.clientType = clientType || "storefront";
    }
    next();
  });

  io.on("connection", (socket) => {
    socket.join("catalog_sync");
    if (socket.role && socket.role !== "GUEST") {
      socket.join(`role_${socket.role}`);
    }
    if (socket.userId) {
      socket.join(`user_${socket.userId}`);
    }

    socket.on("join_room", (room) => {
      if (typeof room === "string" && room.trim()) {
        socket.join(room.trim());
      }
    });

    socket.on("leave_room", (room) => {
      if (typeof room === "string" && room.trim()) {
        socket.leave(room.trim());
      }
    });

    socket.on("disconnect", () => {
      // client disconnected
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized");
  }
  return io;
};

module.exports = {
  initializeSocket,
  getIO,
};
