import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 30
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false // Don't return password by default
    },
    profilePicture: {
      type: String,
      default: null
    },
    bestScores: [{
      difficulty: String,
      score: Number,
      time: Number,
      moves: Number
    }],
    isVerified: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
)

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()

  try {
    const salt = await bcrypt.genSalt(10)
    this.password = await bcrypt.hash(this.password, salt)
    next()
  } catch (error) {
    next(error)
  }
})

// Method to compare passwords
userSchema.methods.comparePassword = async function (passwordToCheck) {
  return bcrypt.compare(passwordToCheck, this.password)
}

// Index for faster queries
userSchema.index({ email: 1 })
userSchema.index({ username: 1 })

export default mongoose.model('User', userSchema)
