// src/menuScene.js
import Phaser from 'phaser';

export class MenuScene extends Phaser.Scene { 
    constructor() {
        super({ key: 'MenuScene' });
    }

    preload() {
        this.load.image('menu_background', 'assets/MenuBackground.png'); 
    }

    create() {
        // --- Adiciona o background ---
        const gameWidth = this.sys.game.config.width;
        const gameHeight = this.sys.game.config.height;
        const bg = this.add.image(gameWidth / 2, gameHeight / 2, 'menu_background');
        const scaleX = gameWidth / bg.width;
        const scaleY = gameHeight / bg.height;
        const scale = Math.max(scaleX, scaleY); 
        bg.setScale(scale).setScrollFactor(0); // Simplificado

        // --- Título do Jogo ---
        const titleText = this.add.text( 100, 80, 'IZO:Experience', {
                fontFamily: 'Georgia, "Goudy Old Style", Times, serif', 
                fontSize: '48px', color: '#E0C873', stroke: '#000000', strokeThickness: 6,
                shadow: { offsetX: 2, offsetY: 2, color: '#000', blur: 5, stroke: true, fill: true }
            }).setOrigin(0, 0.5); 

        const underline = this.add.graphics({ lineStyle: { width: 2, color: 0xE0C873, alpha: 1 } }); // Simplificado
        underline.strokeLineShape(new Phaser.Geom.Line(
            titleText.x, titleText.y + titleText.displayHeight / 2 - 5, 
            titleText.x + titleText.displayWidth, titleText.y + titleText.displayHeight / 2 - 5
        ));

        // --- Opções do Menu ---
        const menuOptions = [
            { text: 'PLAY', scene: 'cenaInicial' }, 
            { text: 'CREDITS', scene: null }, // Define scene como null se não existir ainda
            { text: 'OPTIONS', scene: null }, 
            { text: 'EXIT', scene: 'ExitGame' } 
        ];
        let startY = 250; 
        const spacing = 60; 

        menuOptions.forEach((option, index) => {
            const menuItem = this.add.text( 100, startY + (index * spacing), option.text, {
                    fontFamily: 'Georgia, "Goudy Old Style", Times, serif', 
                    fontSize: '32px', color: '#FFD700', stroke: '#000000', strokeThickness: 4
                }).setOrigin(0, 0.5).setInteractive({ useHandCursor: true }); 

            menuItem.on('pointerover', () => { menuItem.setStyle({ fill: '#FFFFA0', stroke: '#333333' }); });
            menuItem.on('pointerout', () => { menuItem.setStyle({ fill: '#FFD700', stroke: '#000000' }); });

            menuItem.on('pointerdown', () => {
                if (option.scene === 'cenaInicial') {
                    this.scene.start('cenaInicial'); 
                } else if (option.scene === 'ExitGame') {
                    console.log("Tentando sair (limitado no navegador)...");
                    
                } else if (option.scene) { 
                    console.log(`Iniciando cena: ${option.scene}`);
                   
                } else {
                     console.log(`Opção "${option.text}" clicada (cena não implementada).`);
                }
            });
        });
    }
}