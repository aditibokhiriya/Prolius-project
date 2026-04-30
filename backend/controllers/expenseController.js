const Expense = require('../models/Expense');

const getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find()
      .populate('assetRef', 'registrationNumber make model _id')
      .populate('createdBy', 'username email');
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createExpense = async (req, res) => {
  const { assetRef, assetModel, amount, category, description, date } = req.body;
  try {
    const expense = await Expense.create({
      assetRef,
      assetModel,
      amount,
      category,
      description,
      date,
      createdBy: req.user._id
    });
    res.status(201).json(expense);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  getExpenses,
  createExpense
};
