const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const validator = require('validator');

const userSchema = new mongoose.Schema(
  {
    name: { 
      type: String, 
      required: [true, 'Please provide your name'],
      trim: true,
      maxlength: [50, 'Name cannot be more than 50 characters'],
      minlength: [2, 'Name must be at least 2 characters long']
    },
    email: { 
      type: String, 
      required: [true, 'Please provide your email'],
      unique: true,
      lowercase: true, 
      trim: true,
      validate: [validator.isEmail, 'Please provide a valid email address'],
      index: true
    },
    phoneNumber: { 
      type: String, 
      required: [true, 'Please provide your phone number'],
      trim: true,
      validate: {
        validator: function(v) {
          return /^\+?[1-9]\d{1,14}$/.test(v); // E.164 format
        },
        message: 'Please provide a valid phone number with country code'
      }
    },
    address: [{
      label: {
        type: String,
        required: [true, 'Address label is required'],
        enum: {
          values: ['home', 'work', 'other'],
          message: 'Address label must be either home, work, or other'
        }
      },
      street: {
        type: String,
        required: [true, 'Street address is required'],
        trim: true,
        maxlength: [200, 'Street address cannot be more than 200 characters']
      },
      city: {
        type: String,
        required: [true, 'City is required'],
        trim: true,
        maxlength: [100, 'City name cannot be more than 100 characters']
      },
      state: {
        type: String,
        trim: true,
        maxlength: [100, 'State name cannot be more than 100 characters']
      },
      zip: {
        type: String,
        required: [true, 'ZIP/Postal code is required'],
        trim: true,
        validate: {
          validator: function(v) {
            return /^[a-zA-Z0-9\-\s]+$/.test(v);
          },
          message: 'Please provide a valid ZIP/Postal code'
        }
      },
      country: {
        type: String,
        required: [true, 'Country is required'],
        trim: true,
        maxlength: [100, 'Country name cannot be more than 100 characters']
      },
      isDefault: {
        type: Boolean,
        default: false
      }
    }],
    role: { 
      type: String, 
      enum: {
        values: ['user', 'admin'],
        message: 'Role must be either user or admin'
      }, 
      default: 'user' 
    },
    password: { 
      type: String, 
      required: [true, 'Please provide a password'],
      minlength: [8, 'Password must be at least 8 characters long'],
      select: false,
      validate: {
        validator: function(v) {
          // At least one uppercase, one lowercase, one number, and one special character
          return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])(?=.{8,})/.test(v);
        },
        message: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
      }
    },
    passwordChangedAt: Date,
    passwordResetToken: String,
    passwordResetExpires: Date,
    emailVerified: {
      type: Boolean,
      default: false
    },
    active: {
      type: Boolean,
      default: true,
      select: false
    }
  }, 
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes
userSchema.index({ 'address.isDefault': 1 });

// Hash password before save
userSchema.pre('save', async function(next) {
  if (!this.isModified('password') || this.isNew) return next();
  
  this.passwordChangedAt = Date.now() - 1000; // Ensure token is created after password change
  next();
});

userSchema.pre('save', async function(next) {
  // Only run this function if password was actually modified
  if (!this.isModified('password')) return next();
  
  // Hash the password with cost of 12
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Query middleware to filter out inactive users by default
userSchema.pre(/^find/, function(next) {
  // this points to the current query
  this.find({ active: { $ne: false } });
  next();
});

// Instance method to check if password is correct
userSchema.methods.correctPassword = async function(candidatePassword, userPassword) {
  return await bcrypt.compare(candidatePassword, userPassword);
};

// Instance method to check if user changed password after the token was issued
userSchema.methods.changedPasswordAfter = function(JWTTimestamp) {
  if (this.passwordChangedAt) {
    const changedTimestamp = parseInt(this.passwordChangedAt.getTime() / 1000, 10);
    return JWTTimestamp < changedTimestamp;
  }
  // False means NOT changed
  return false;
};

// Virtual for user's full name
userSchema.virtual('fullName').get(function() {
  return this.name;
});

// Virtual for user's default address
userSchema.virtual('defaultAddress').get(function() {
  return this.address.find(addr => addr.isDefault) || this.address[0] || null;
});

// Method to add a new address
userSchema.methods.addAddress = function(newAddress) {
  // If this is the first address, set as default
  if (this.address.length === 0) {
    newAddress.isDefault = true;
  }
  
  this.address.push(newAddress);
  return this.save();
};

// Method to set default address
userSchema.methods.setDefaultAddress = function(addressId) {
  // Set all addresses to not default
  this.address.forEach(addr => {
    addr.isDefault = addr._id.toString() === addressId.toString();
  });
  
  return this.save();
};

module.exports = mongoose.model('User', userSchema);
