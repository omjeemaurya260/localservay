// Socket.IO event handlers for real-time communication
const prisma = require('../utils/prismaClient');

const connectedUsers = new Map(); // userId -> socketId

function setupSocketHandlers(io) {
  io.on('connection', (socket) => {
    console.log(`📡 Client connected: ${socket.id}`);

    // User subscribes with their location for nearby alerts
    socket.on('subscribe', ({ userId, lat, lng, radius = 5 }) => {
      if (userId) {
        connectedUsers.set(userId, { socketId: socket.id, lat, lng, radius });
      }
      // Join room based on location grid (approx 1-degree grid)
      const gridLat = Math.floor(lat * 10) / 10;
      const gridLng = Math.floor(lng * 10) / 10;
      const room = `grid:${gridLat}:${gridLng}`;
      socket.join(room);
      socket.emit('subscribed', { room, message: 'Subscribed to local alerts' });
    });

    // User joins admin room
    socket.on('join_admin', ({ token }) => {
      // Simplified: in production verify JWT
      socket.join('admin');
    });

    // User disconnects
    socket.on('disconnect', () => {
      for (const [userId, data] of connectedUsers.entries()) {
        if (data.socketId === socket.id) {
          connectedUsers.delete(userId);
          break;
        }
      }
      console.log(`📴 Client disconnected: ${socket.id}`);
    });
  });
}

// Broadcast new report to relevant location grid cells
function broadcastNewReport(io, report) {
  const gridLat = Math.floor(report.latitude * 10) / 10;
  const gridLng = Math.floor(report.longitude * 10) / 10;

  // Broadcast to nearby grid cells (3x3 grid around report)
  for (let dLat = -0.1; dLat <= 0.1; dLat += 0.1) {
    for (let dLng = -0.1; dLng <= 0.1; dLng += 0.1) {
      const room = `grid:${(gridLat + dLat).toFixed(1)}:${(gridLng + dLng).toFixed(1)}`;
      io.to(room).emit('new_report', report);
    }
  }

  // Also broadcast to admin room
  io.to('admin').emit('new_report', report);
}

// Broadcast report update (confirmations, disputes, status changes)
function broadcastReportUpdate(io, report) {
  const gridLat = Math.floor(report.latitude * 10) / 10;
  const gridLng = Math.floor(report.longitude * 10) / 10;

  for (let dLat = -0.1; dLat <= 0.1; dLat += 0.1) {
    for (let dLng = -0.1; dLng <= 0.1; dLng += 0.1) {
      const room = `grid:${(gridLat + dLat).toFixed(1)}:${(gridLng + dLng).toFixed(1)}`;
      io.to(room).emit('report_updated', report);
    }
  }

  io.to('admin').emit('report_updated', report);
}

module.exports = { setupSocketHandlers, broadcastNewReport, broadcastReportUpdate, connectedUsers };
