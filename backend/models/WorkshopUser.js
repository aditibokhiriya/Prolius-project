const mongoose = require('mongoose');

const workshopUserSchema = mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Please add a company name'],
    },
    firstName: {
      type: String,
      required: [true, 'Please add a first name'],
    },
    lastName: {
      type: String,
      required: [true, 'Please add a last name'],
    },
    email: {
      type: String,
      required: [true, 'Please add an email'],
      unique: true,
    },
    landlineNumber: {
      type: String,
    },
    mobileNumber: {
      type: String,
    },
    address1: {
      type: String,
      required: [true, 'Please add address line 1'],
    },
    address2: {
      type: String,
    },
    townCity: {
      type: String,
      required: [true, 'Please add a town or city'],
    },
    postcode: {
      type: String,
      required: [true, 'Please add a postcode'],
    },
    enableAccountLogin: {
      type: String,
      enum: ['Yes', 'No'],
      default: 'Yes',
    },
    status: {
      type: String,
      enum: ['Activated', 'Pending', 'Re-send invite'],
      default: 'Activated',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('WorkshopUser', workshopUserSchema);
