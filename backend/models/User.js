const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, default: 'Student' },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 4 },
    role: { type: String, enum: ['student', 'admin', 'professor', 'citizen', 'officer'], default: 'student' },
    department: { type: String, default: 'Computer Science' },
    phone: { type: String, default: '' },
    studentId: { type: String, default: 'STU2026001' },
    year: { type: String, default: '2nd Year' },
    emailNotif: { type: Boolean, default: true },
    pushNotif: { type: Boolean, default: true },
    smsNotif: { type: Boolean, default: false },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
