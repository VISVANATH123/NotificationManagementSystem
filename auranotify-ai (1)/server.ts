/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import { createServer as createHttpServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = createHttpServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  const PORT = 3000;

  // In-memory store for notifications (server as source of truth)
  let notifications: any[] = [
    {
      id: '1',
      title: 'System Maintenance',
      message: 'The system will undergo maintenance tonight at 2 AM. Please save your work.',
      category: 'system',
      priority: 'high',
      timestamp: new Date(),
      isRead: false,
      isBookmarked: false,
      recipients: ['all']
    },
    {
      id: '2',
      title: 'New Marketing Campaign',
      message: 'The Spring 2026 marketing campaign is now live. Check the dashboard for analytics.',
      category: 'marketing',
      priority: 'medium',
      timestamp: new Date(Date.now() - 3600000),
      isRead: true,
      isBookmarked: true,
      recipients: ['all']
    }
  ];

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // Send current state to new client
    socket.emit("init", notifications);

    // Handle new notification
    socket.on("notification:create", (notif) => {
      const newNotif = {
        ...notif,
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date(),
        isRead: false,
        isBookmarked: false,
      };
      notifications = [newNotif, ...notifications];
      // Broadcast to all clients including sender
      io.emit("notification:new", newNotif);
    });

    // Handle mark as read
    socket.on("notification:read", (id) => {
      notifications = notifications.map(n => n.id === id ? { ...n, isRead: true } : n);
      io.emit("notification:updated", notifications);
    });

    // Handle delete
    socket.on("notification:delete", (id) => {
      notifications = notifications.filter(n => n.id !== id);
      io.emit("notification:updated", notifications);
    });

    // Handle mark all as read
    socket.on("notification:readAll", () => {
      notifications = notifications.map(n => ({ ...n, isRead: true }));
      io.emit("notification:updated", notifications);
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
