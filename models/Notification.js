import mongoose from "mongoose";

const NotificationSchema = new mongoose.Schema({
  studentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Student", 
    required: true 
  },
  type: { 
    type: String, 
    enum: ["Event", "Result", "Placement"], 
    required: true 
  },
  message: { 
    type: String, 
    required: true 
  },
  isRead: { 
    type: Boolean, 
    default: false 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

// Helper to format date to "YYYY-MM-DD HH:mm:ss"
function formatDate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  const seconds = String(d.getSeconds()).padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

// Set up toJSON transform to meet the requested response format
NotificationSchema.set("toJSON", {
  transform: (doc, ret) => {
    return {
      ID: ret._id.toString(),
      Type: ret.type,
      Message: ret.message,
      Timestamp: formatDate(ret.createdAt),
      isRead: ret.isRead
    };
  }
});

// Set up toObject transform similarly
NotificationSchema.set("toObject", {
  transform: (doc, ret) => {
    return {
      ID: ret._id.toString(),
      Type: ret.type,
      Message: ret.message,
      Timestamp: formatDate(ret.createdAt),
      isRead: ret.isRead
    };
  }
});

const Notification = mongoose.model("Notification", NotificationSchema);
export default Notification;
