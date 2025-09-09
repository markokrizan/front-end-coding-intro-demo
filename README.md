# 🍽️ MealPlan Pro - Interactive Meal Planning Demo

A beautiful, interactive meal planning application built with **vanilla HTML, CSS, and JavaScript** to demonstrate the power and possibilities of front-end web development.

## 🎯 Project Purpose

This project was created as a **beginner-friendly demonstration** of what's possible with web development. It showcases:

- **Modern UI/UX design** with CSS gradients, animations, and responsive layouts
- **Interactive JavaScript functionality** including drag-and-drop, filtering, and data persistence
- **Real-world application structure** that mimics professional SaaS products
- **Clean, readable code** that's perfect for learning

## ✨ Features

### 🏠 Landing Page
- **Stunning visual design** with gradient backgrounds and floating animations
- **Smooth scrolling navigation** and interactive elements
- **Responsive design** that works on all devices
- **Professional marketing layout** with features, testimonials, and call-to-action

### 🍱 Meal Cards Page
- **15 pre-loaded meals** with detailed nutritional information
- **Category filtering** (Breakfast, Lunch, Dinner, Snacks)
- **Drag-and-drop functionality** to assign meals to days
- **Interactive meal details** with ingredients and instructions
- **Visual feedback** with animations and toast notifications

### 📅 Weekly Planner (Kanban)
- **7-day weekly view** with drag-and-drop meal organization
- **Real-time macro calculations** for each day and weekly averages
- **Persistent data storage** using localStorage
- **Export functionality** to save meal plans as text files
- **Mobile-friendly touch interactions**

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- A local web server (recommended) or simply open the files directly

### Installation

1. **Clone or download** this repository
2. **Navigate to the project folder**
3. **Open with a local server** (recommended):
   ```bash
   # Using Python 3
   python -m http.server 8000
   
   # Using Node.js (if you have http-server installed)
   npx http-server
   
   # Using PHP
   php -S localhost:8000
   ```
4. **Or simply open** `index.html` in your browser

### Usage

1. **Start at the landing page** (`index.html`) to see the marketing site
2. **Click "Start Planning Now"** to go to the meal cards page
3. **Browse and filter meals** by category
4. **Add meals to days** by:
   - Dragging meals to the day buttons at the bottom
   - Clicking "Add to Day" and selecting a day
5. **Visit the Weekly Planner** to see your organized meals
6. **Drag meals between days** to reorganize your week
7. **Export your plan** using the export button

## 🛠️ Technical Implementation

### File Structure
```
front-end-coding-intro-demo/
├── index.html              # Landing page
├── meal-cards.html         # Meal selection page
├── meal-kanban.html        # Weekly planner
├── styles/
│   ├── landing.css         # Landing page styles
│   ├── meal-cards.css      # Meal cards page styles
│   └── meal-kanban.css     # Kanban page styles
├── scripts/
│   ├── landing.js          # Landing page interactions
│   ├── meal-cards.js       # Meal cards functionality
│   └── meal-kanban.js      # Kanban functionality
├── data/
│   └── meals.json          # Meal database
└── README.md
```

### Key Technologies Used

- **HTML5**: Semantic markup and modern structure
- **CSS3**: 
  - Flexbox and Grid layouts
  - CSS animations and transitions
  - Responsive design with media queries
  - Modern styling with gradients and shadows
- **JavaScript ES6+**:
  - Async/await for data loading
  - Local storage for data persistence
  - Drag and drop API
  - Touch events for mobile support
  - Modular code organization

### Notable Features

#### 🎨 CSS Highlights
- **Gradient backgrounds** and modern color schemes
- **Smooth animations** and hover effects
- **Responsive grid layouts** that adapt to screen size
- **Custom styled components** without external frameworks

#### 💻 JavaScript Highlights
- **Drag and drop functionality** with both mouse and touch support
- **Data persistence** using localStorage
- **Dynamic DOM manipulation** for real-time updates
- **Event delegation** and efficient event handling
- **Modular functions** for maintainable code

## 📱 Responsive Design

The application is fully responsive and works great on:
- **Desktop computers** (1200px+)
- **Tablets** (768px - 1199px)
- **Mobile phones** (320px - 767px)

## 🎓 Learning Opportunities

This project demonstrates:

### For Beginners
- How to structure a multi-page web application
- CSS layout techniques (Flexbox, Grid)
- JavaScript event handling and DOM manipulation
- Working with JSON data
- Creating interactive user interfaces

### For Intermediate Developers
- Advanced CSS animations and transitions
- Drag and drop implementation
- Local storage data management
- Touch event handling for mobile
- Code organization and best practices

## 🔧 Customization

### Adding New Meals
Edit `data/meals.json` to add new meals:
```json
{
  "id": 16,
  "name": "Your Meal Name",
  "category": "breakfast|lunch|dinner|snack",
  "image": "🍕",
  "description": "Meal description",
  "instructions": "Step-by-step instructions",
  "prepTime": "15 minutes",
  "servings": 1,
  "macros": {
    "calories": 400,
    "protein": 25,
    "carbs": 30,
    "fat": 15
  },
  "ingredients": ["ingredient 1", "ingredient 2"]
}
```

### Styling Customization
- Modify CSS custom properties in the `:root` selector
- Change color schemes by updating the gradient values
- Adjust animations by modifying keyframe rules

### Functionality Extensions
- Add user authentication
- Implement meal favorites
- Add shopping list generation
- Create meal prep scheduling

## 🌟 Why This Project is Great for Learning

1. **Real-world application**: Not just a tutorial - it's a functional app
2. **Modern techniques**: Uses current best practices and modern JavaScript
3. **No frameworks**: Pure HTML, CSS, and JavaScript for fundamental understanding
4. **Progressive complexity**: Starts simple, builds to advanced features
5. **Visual appeal**: Creates something you'd actually want to use
6. **Mobile-first**: Demonstrates responsive design principles

## 🚀 Next Steps

After exploring this project, you might want to learn:

- **React or Vue.js** for component-based development
- **Node.js and Express** for backend development
- **Database integration** with MongoDB or PostgreSQL
- **API development** for data management
- **Authentication systems** for user management
- **Deployment** to platforms like Vercel, Netlify, or Heroku

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

Feel free to fork this project and make improvements! Some ideas:
- Add more meal categories
- Implement user accounts
- Add meal ratings and reviews
- Create a shopping list feature
- Add nutritional goal tracking

---

**Built with ❤️ to demonstrate the amazing possibilities of web development**

*Perfect for beginners who want to see what they can build with HTML, CSS, and JavaScript!* 