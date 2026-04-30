const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, 'backend/.env') });

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');
    
    // Define the schema as it is used in the app
    const MessageTemplate = mongoose.model('MessageTemplate', new mongoose.Schema({
      title: String,
      content: String,
      category: String,
      templateType: String
    }));

    const templates = await MessageTemplate.find({});
    console.log('Current Templates:');
    console.log(JSON.stringify(templates, null, 2));
    
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

connectDB();
