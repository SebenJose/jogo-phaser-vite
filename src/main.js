import Phaser from 'phaser';
import { MenuScene } from './menuScene.js'; 
import { MinhaCena } from './gameScene.js'; 

const config = {
    type: Phaser.AUTO,
    width: 800, 
    height: 600, 
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 900 },
            debug: false 
        }
    },
    
    scene: [ MenuScene, MinhaCena ], 
    backgroundColor: '#000000', 
    render: {
        pixelArt: true 
    }
};

new Phaser.Game(config);