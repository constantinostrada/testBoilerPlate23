# testBoilerPlate23

A modern, production-ready HTML/CSS boilerplate project with responsive design, accessibility features, and development tools.

## 🚀 Features

- **Modern HTML5**: Semantic markup with proper meta tags and accessibility features
- **Responsive CSS3**: Mobile-first design with CSS Grid and Flexbox
- **Cross-browser Compatibility**: Includes Normalize.css and vendor prefixes
- **Accessibility Ready**: WCAG guidelines compliance with keyboard navigation
- **Performance Optimized**: Minimal CSS, optimized images, and efficient JavaScript
- **Development Tools**: Linting, formatting, and build scripts included
- **SEO Friendly**: Proper meta tags, Open Graph, and Twitter Card support

## 📦 Project Structure

```
testBoilerPlate23/
├── src/
│   ├── css/
│   │   ├── normalize.css      # CSS reset/normalize
│   │   └── styles.css         # Main stylesheet
│   └── js/
│       └── main.js           # Main JavaScript file
├── assets/
│   └── (favicon files)      # Favicon and touch icons
├── dist/                     # Build output directory
├── index.html               # Main HTML file
├── package.json             # Dependencies and scripts
├── .gitignore              # Git ignore rules
├── .prettierrc             # Prettier configuration
├── .stylelintrc.json       # StyleLint configuration
├── .htmlhintrc             # HTMLHint configuration
└── README.md               # This file
```

## 🛠️ Setup Instructions

### Prerequisites

- Node.js (version 14 or higher)
- npm or yarn package manager

### Installation

1. **Clone or download** this project to your local machine
2. **Navigate** to the project directory:
   ```bash
   cd testBoilerPlate23
   ```
3. **Install dependencies**:
   ```bash
   npm install
   ```

### Development

- **Start development server**:
  ```bash
  npm run dev
  ```
  This will start a live server on `http://localhost:3000`

- **Format code**:
  ```bash
  npm run format
  ```

- **Lint CSS**:
  ```bash
  npm run lint:css
  ```

- **Lint HTML**:
  ```bash
  npm run lint:html
  ```

- **Validate all**:
  ```bash
  npm run validate
  ```

### Production Build

- **Build for production**:
  ```bash
  npm run build
  ```
  This will create minified CSS and HTML files in the `dist/` directory

- **Serve production build**:
  ```bash
  npm start
  ```

## 🎨 Customization

### CSS Custom Properties

The project uses CSS custom properties (CSS variables) for easy theming. Key variables are defined in `:root` at the top of `src/css/styles.css`:

- **Colors**: Primary, secondary, success, danger, warning, info colors
- **Typography**: Font families, sizes, and line heights
- **Spacing**: Consistent spacing scale
- **Layout**: Container widths, breakpoints
- **Shadows and Effects**: Box shadows, border radius, transitions

### Responsive Breakpoints

- **Mobile**: Up to 767px
- **Tablet**: 768px and up
- **Desktop**: 1024px and up

### Grid System

The project includes a flexible CSS Grid system:
- `.grid` - Base grid container
- `.grid--2-col` - 2-column responsive grid
- `.grid--3-col` - 3-column responsive grid

## 🔧 Browser Support

- Chrome 60+
- Firefox 60+
- Safari 12+
- Edge 79+
- iOS Safari 12+
- Android Chrome 60+

## ♿ Accessibility Features

- Semantic HTML5 elements
- ARIA labels and roles where needed
- Keyboard navigation support
- Focus management
- Skip links for screen readers
- High contrast support
- Reduced motion support

## 🚀 Performance

- Minimal CSS and JavaScript
- Optimized font loading
- Efficient CSS selectors
- Mobile-first responsive images
- Print stylesheet included

## 📱 Mobile Features

- Responsive navigation with hamburger menu
- Touch-friendly button sizes
- Optimized typography for mobile reading
- Fast loading on slow connections

## 🔍 SEO

- Proper HTML document structure
- Meta tags for description and keywords
- Open Graph tags for social sharing
- Twitter Card support
- Structured data ready

## 🎯 Development Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server with live reload |
| `npm run build` | Build production-ready files |
| `npm start` | Serve production build |
| `npm run format` | Format code with Prettier |
| `npm run lint:css` | Lint CSS files with StyleLint |
| `npm run lint:html` | Lint HTML files with HTMLHint |
| `npm run validate` | Run all linting tasks |

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📞 Support

If you have any questions or need help with setup, please:
- Check the documentation above
- Look for existing issues in the repository
- Create a new issue with detailed information

## 🙏 Acknowledgments

- [Normalize.css](https://necolas.github.io/normalize.css/) for CSS reset
- [HTML5 Boilerplate](https://html5boilerplate.com/) for inspiration
- Modern web standards and accessibility guidelines

---

**Happy coding!** 🎉