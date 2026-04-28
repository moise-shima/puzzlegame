import mongoose from 'mongoose'

const scoreSchema = new mongoose.Schema(
  {
    playerName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 10000
    },
    time: {
      type: Number,
      required: true,
      min: 0
    },
    moves: {
      type: Number,
      required: true,
      min: 0
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true
    },
    gridSize: {
      type: Number,
      enum: [3, 4, 5],
      required: true
    },
    status: {
      type: String,
      enum: ['completed', 'abandoned'],
      default: 'completed'
    }
  },
  { timestamps: true }
)

// Index for faster queries
scoreSchema.index({ difficulty: 1, score: -1 })
scoreSchema.index({ userId: 1 })
scoreSchema.index({ createdAt: -1 })

export default mongoose.model('Score', scoreSchema)
