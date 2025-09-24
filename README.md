# Space Flappy Bird

A space-themed implementation of the classic Flappy Bird game built with HTML5 Canvas and JavaScript. Navigate a cartoon spaceship through space pillars while collecting stars in this engaging browser-based game.

## Features

- **Progressive Difficulty System**: Game starts easy and gradually increases challenge based on score
- **Space Theme**: Cartoon spaceship with engine effects navigating through space pillars
- **Collectible Stars**: Glowing stars provide bonus points and enhance gameplay
- **Animated Background**: Twinkling star field creates immersive space atmosphere
- **Sound Effects**: Procedurally generated space-themed audio using Web Audio API
- **Responsive Design**: Optimized for both desktop and mobile devices
- **High Score Persistence**: Local storage maintains high scores across sessions
- **Visual Feedback**: Level progression indicators and smooth animations

## Gameplay

### Objective
Navigate your spaceship through randomly generated space pillars without colliding. Collect stars for bonus points and achieve the highest score possible.

### Controls
- **Desktop**: Space bar or mouse click
- **Mobile**: Tap screen
- **Start/Restart**: Use on-screen buttons

### Scoring
- **1 point**: Pass through each pillar
- **5 points**: Collect a star
- **Progressive levels**: Every 5 points increases difficulty

### Difficulty Progression
The game features a sophisticated difficulty scaling system:
- **Levels 1-2**: Beginner-friendly with large gaps and slow speed
- **Levels 3-5**: Easy difficulty with moderate challenge
- **Levels 6-10**: Balanced gameplay
- **Levels 11-15**: Advanced difficulty
- **Levels 16+**: Expert level with maximum challenge

## Technical Implementation

### Architecture
- **Frontend**: Pure HTML5, CSS3, and JavaScript (ES6+)
- **Rendering**: HTML5 Canvas with 60fps animation loop
- **Audio**: Web Audio API for procedural sound generation
- **Storage**: Browser localStorage for high score persistence
- **Responsive**: CSS Grid and Flexbox for adaptive layouts

### Game Engine Features
- **Physics System**: Custom gravity and collision detection
- **Progressive Difficulty**: Dynamic parameter adjustment based on score
- **Particle Effects**: Animated background stars and visual feedback
- **State Management**: Clean game state handling (start, playing, game over)
- **Performance**: Optimized rendering and memory management

### Browser Compatibility
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Installation

### Local Development
1. Clone or download the repository
2. Open `index.html` in a modern web browser
3. No additional dependencies or build process required

### File Structure
```
space-flappy-bird/
├── index.html          # Main HTML file
├── styles.css          # CSS styling and responsive design
├── game.js            # Complete game engine and logic
└── README.md          # Project documentation
```

## Development

### Code Organization
The game is built with a single JavaScript class (`SpaceFlappyBird`) that handles:
- Game state management
- Physics and collision detection
- Rendering and animation
- Audio system
- Progressive difficulty scaling
- User input handling

### Customization
Key parameters can be easily modified in the constructor:
- `gravity`: Spaceship fall speed
- `jumpPower`: Jump strength
- `pillarGap`: Space between pillars
- `pillarSpeed`: Movement speed
- `pillarSpawnInterval`: Pillar generation frequency

### Performance Considerations
- Canvas rendering optimized for 60fps
- Efficient collision detection algorithms
- Memory management for dynamic objects
- Responsive design for various screen sizes

## License

This project is open source and available under the MIT License.

## Contributing

Contributions are welcome. Please feel free to submit pull requests or open issues for bugs and feature requests.

## Acknowledgments

Inspired by the classic Flappy Bird game with a modern space theme and enhanced gameplay mechanics.
