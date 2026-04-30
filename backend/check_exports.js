const controller = require('./controllers/messageController');
console.log('Exports:', Object.keys(controller));
for (const key in controller) {
  console.log(`${key}: ${typeof controller[key]}`);
}
