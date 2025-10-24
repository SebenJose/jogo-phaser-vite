import Phaser from 'phaser'; // Importa Phaser para poder usá-lo nesta cena

let player;
let keys;

export class MinhaCena extends Phaser.Scene {

    constructor() {
        super({ key: 'cenaInicial' }); // O identificador único para esta cena
    }

    // 2. preload(): Carregar assets do jogo
    preload() {

        // --- PRELOAD DO PLAYER ---
        this.load.spritesheet('player_idle_sheet', 'assets/IDLE.png', { frameWidth: 96, frameHeight: 96 });
        this.load.spritesheet('player_walk_sheet', 'assets/WALK.png', { frameWidth: 96, frameHeight: 96 });
        this.load.spritesheet('player_run_sheet', 'assets/RUN.png', { frameWidth: 96, frameHeight: 96 });
        this.load.spritesheet('player_death_sheet', 'assets/DEATH.png', { frameWidth: 96, frameHeight: 96 });
        this.load.spritesheet('player_jump_sheet', 'assets/JUMP.png', { frameWidth: 96, frameHeight: 96 });
        this.load.spritesheet('player_dash_sheet', 'assets/DASH.png', { frameWidth: 96, frameHeight: 96 });
        this.load.spritesheet('player_attack1_sheet', 'assets/ATTACK 1.png', { frameWidth: 96, frameHeight: 96 });
        this.load.spritesheet('player_attack2_sheet', 'assets/ATTACK 2.png', { frameWidth: 96, frameHeight: 96 });
        this.load.spritesheet('player_attack3_sheet', 'assets/ATTACK 3.png', { frameWidth: 96, frameHeight: 96 });

        // --- PRELOAD DO MAPA ---
        this.load.image('map_tiles', 'assets/Tilemap.png');
        this.load.tilemapTiledJSON('mapa_lvl1', 'assets/mapa1.tmj');

        // PRELOAD DO BACKGROUND
        this.load.image('background', 'assets/background.png');
    }

    // 3. create(): Configurar a cena, criar objetos, etc.
    create() {
        const mapScale = 3;

        // --- CARREGAMENTO DO MAPA E CAMADAS ---
        const map = this.make.tilemap({ key: 'mapa_lvl1' });
        // 'tiles' é o nome do tileset dentro do seu arquivo .tmj
        const tileset = map.addTilesetImage('tiles', 'map_tiles'); 
        const groundLayer = map.createLayer('Camada de Blocos 1', tileset, 0, 0);
        const detailsLayer = map.createLayer('Camada de Blocos 2', tileset, 0, 0);
        
        groundLayer.setScale(mapScale);
        detailsLayer.setScale(mapScale);
        groundLayer.setCollisionByExclusion([-1]); // Define colisões para blocos
        
        const scaledMapWidth = map.widthInPixels * mapScale;
        const scaledMapHeight = map.heightInPixels * mapScale;

        // --- CRIAÇÃO E POSICIONAMENTO DO BACKGROUND ---
        const bgOriginalWidth = this.textures.get('background').source[0].width;
        const bgOriginalHeight = this.textures.get('background').source[0].height;
        
        this.backgroundImage = this.add.image(0, 0, 'background').setOrigin(0, 0); 
        this.backgroundImage.setDepth(-10); // Envia o background para trás
        
        const scaleX = scaledMapWidth / bgOriginalWidth;
        const finalScale = scaleX;
        this.backgroundImage.setScale(finalScale);

        this.backgroundImage.y = -100;
        this.backgroundImage.setScrollFactor(0);


        // --- CRIAÇÃO DO PLAYER ---
        player = this.physics.add.sprite(100, 100, 'player_idle_sheet');
        player.setScale(3);
        player.setBodySize(32, 40); // Ajusta o tamanho da hitbox do player
        player.setOffset(32, 40); // Ajusta o offset da hitbox
        this.physics.add.collider(player, groundLayer); // Adiciona colisão do player com a camada do chão
        
        // Define os limites do mundo físico
        this.physics.world.setBounds(0, 0, scaledMapWidth, scaledMapHeight);
        player.setCollideWorldBounds(true); // Player colide com os limites do mundo

        // Configura a câmera para seguir o player
        this.cameras.main.startFollow(player, true, 0.08, 0.08);
        this.cameras.main.setBounds(0, 0, scaledMapWidth, scaledMapHeight); // Limites da câmera


        // --- Configurações de input e animações DO PLAYER ---
        keys = this.input.keyboard.addKeys('A,D,SHIFT,P,SPACE,C'); // Mapeia as teclas
        this.input.on('pointerdown', this.handleMouseClick, this); // Detecta cliques do mouse

        // Criação das animações
        this.anims.create({ key: 'idle', frames: this.anims.generateFrameNumbers('player_idle_sheet', { start: 0, end: 9 }), frameRate: 10, repeat: -1 });
        this.anims.create({ key: 'walk', frames: this.anims.generateFrameNumbers('player_walk_sheet', { start: 0, end: 9 }), frameRate: 10, repeat: -1 });
        this.anims.create({ key: 'run', frames: this.anims.generateFrameNumbers('player_run_sheet', { start: 0, end: 11 }), frameRate: 12, repeat: -1 });
        this.anims.create({ key: 'death', frames: this.anims.generateFrameNumbers('player_death_sheet', { start: 0, end: 8 }), frameRate: 10, repeat: 0 });
        this.anims.create({ key: 'jump_up', frames: this.anims.generateFrameNumbers('player_jump_sheet', { start: 0, end: 0 }) }); // Primeiro frame do pulo
        this.anims.create({ key: 'jump_peak', frames: this.anims.generateFrameNumbers('player_jump_sheet', { start: 1, end: 1 }) }); // Meio do pulo
        this.anims.create({ key: 'jump_fall', frames: this.anims.generateFrameNumbers('player_jump_sheet', { start: 2, end: 2 }) }); // Queda
        this.anims.create({ key: 'dash', frames: this.anims.generateFrameNumbers('player_dash_sheet', { start: 0, end: 8 }), frameRate: 20, repeat: 0 });
        this.anims.create({ key: 'attack1', frames: this.anims.generateFrameNumbers('player_attack1_sheet', { start: 0, end: 6 }), frameRate: 15, repeat: 0 });
        this.anims.create({ key: 'attack2', frames: this.anims.generateFrameNumbers('player_attack2_sheet', { start: 0, end: 6 }), frameRate: 15, repeat: 0 });
        this.anims.create({ key: 'attack3', frames: this.anims.generateFrameNumbers('player_attack3_sheet', { start: 0, end: 5 }), frameRate: 15, repeat: 0 });

        // Propriedades de estado para o player
        player.isAttacking = false;
        player.attackQueued = false;
        // Listener para quando uma animação termina
        player.on('animationcomplete', this.onAnimationComplete, this);

        this.setPlayerState('idle'); // Estado inicial do player
    }

    // 4. update(): Lógica do jogo por frame (loop principal)
    update(time, delta) {
        // --- LÓGICA DO PLAYER ---
        if (player && player.body) { // Garante que o player e seu corpo físico existem
            const onFloor = player.body.onFloor();
            
            if (player.currentState === 'death') return; // Se morto, não processa movimentos

            // Lógica de debug para morte instantânea (tecla P)
            if (Phaser.Input.Keyboard.JustDown(keys.P)) {
                this.setPlayerState('death');
                return; 
            }

            // Se o player estiver atacando, apenas processa o ataque e sai do resto da lógica de movimento
            if (player.isAttacking) {
                this.attackStateUpdate();
                return;
            }

            // Se o player estiver em dash, processa o dash e sai
            if (player.currentState === 'dash') {
                this.dashStateUpdate(delta);
                return;
            }

            // Lógica para estado de Pulo/Queda
            if (!onFloor) {
                if (player.body.velocity.y < -10) { // Subindo
                    this.setPlayerState('jump_up');
                } else if (player.body.velocity.y > 10) { // Caindo
                    this.setPlayerState('jump_fall'); // Corrigido para 'jump_fall'
                } else { // No ápice do pulo
                    this.setPlayerState('jump_peak');
                }
            }
            // Lógica para estado no Chão
            else {
                // Dash (apenas no chão)
                if (Phaser.Input.Keyboard.JustDown(keys.C)) {
                    this.setPlayerState('dash');
                    return; 
                }
                // Pulo (apenas no chão)
                else if (Phaser.Input.Keyboard.JustDown(keys.SPACE)) {
                    this.setPlayerState('jump_up'); 
                }
                // Correr (SHIFT + A ou D)
                else if ((keys.A.isDown || keys.D.isDown) && keys.SHIFT.isDown) {
                    this.setPlayerState('run');
                }
                // Andar (A ou D)
                else if (keys.A.isDown || keys.D.isDown) {
                    this.setPlayerState('walk');
                }
                // Parado (Idle)
                else {
                    this.setPlayerState('idle');
                }
            }

            // Movimento Horizontal
            if (keys.A.isDown) {
                let speed = (player.currentState === 'run') ? -300 : -160;
                player.setVelocityX(speed);
                player.setFlipX(true); // Vira o sprite para a esquerda
            }
            else if (keys.D.isDown) {
                let speed = (player.currentState === 'run') ? 300 : 160;
                player.setVelocityX(speed);
                player.setFlipX(false); // Vira o sprite para a direita
            }
            else {
                // Se não estiver apertando A nem D, para o movimento horizontal no chão
                if (onFloor) { 
                    player.setVelocityX(0);
                }
            }
        }
    }

    // --- FUNÇÕES DE LÓGICA AUXILIARES ---

    // Lida com o clique do mouse para ataques
    handleMouseClick(pointer) {
        if (pointer.button === 0) { // Botão esquerdo do mouse
            this.handleAttackInput();
        }
    }

    // Gerencia o input de ataque e combo
    handleAttackInput() {
        const onFloor = player.body.onFloor();
        
        // Não permite atacar no ar (por enquanto)
        if (!onFloor) {
            return;
        }

        if (player.isAttacking) {
            // Se já está atacando, enfileira o próximo ataque para o combo
            player.attackQueued = true;
        } else {
            // Inicia o primeiro ataque
            this.setPlayerState('attack1');
        }
    }

    // Lógica para quando o player está em um estado de ataque
    attackStateUpdate() {
        // Garante que o player pare de se mover horizontalmente durante o ataque
        player.setVelocityX(0);
    }
    
    // Função chamada quando qualquer animação do player termina
    onAnimationComplete(animation, frame) {
        const animKey = animation.key;

        // Se a animação que terminou NÃO for uma de ataque, simplesmente ignora
        if (animKey !== 'attack1' && animKey !== 'attack2' && animKey !== 'attack3') {
            return; 
        }

        // Lógica de combo de ataque: verifica se há um ataque enfileirado
        if (player.attackQueued) {
            player.attackQueued = false; // Consome o ataque enfileirado

            if (animKey === 'attack1') {
                this.setPlayerState('attack2');
            }
            else if (animKey === 'attack2') {
                this.setPlayerState('attack3');
            }
            else if (animKey === 'attack3') {
                this.setPlayerState('idle'); // Volta ao idle após o último ataque do combo
            }
        }
        else {
            // Se não havia ataque enfileirado, volta ao estado idle após o ataque atual
            this.setPlayerState('idle');
        }
    }

    // Lógica específica para o estado de dash
    dashStateUpdate(delta) {
        player.dashTimer -= delta; // Reduz o timer do dash

        // Quando o timer do dash termina, volta ao estado idle e restaura a gravidade
        if (player.dashTimer <= 0) {
            player.body.setAllowGravity(true); // Restaura a gravidade
            this.setPlayerState('idle');
        }
    }

    /**
     * Define o estado atual do player e toca a animação correspondente.
     * Aplica lógicas específicas para cada estado (ex: gravidade, velocidade).
     * @param {string} newState O nome do novo estado (ex: 'idle', 'walk', 'jump_up')
     */
    setPlayerState(newState) {
        // Evita mudar para o mesmo estado ou se o player não existir
        if (!player || player.currentState === newState) {
            return;
        }

        // Resetar algumas propriedades antes de definir o novo estado
        player.body.setAllowGravity(true); // Restaura a gravidade por padrão
        player.isAttacking = false; // Assume que não está atacando, a menos que o novo estado seja um ataque

        player.currentState = newState;
        player.play(newState, true); // true para reiniciar a animação

        // Lógicas específicas para cada novo estado
        if (newState === 'attack1' || newState === 'attack2' || newState === 'attack3') {
            player.isAttacking = true;
            player.attackQueued = false; // Limpa qualquer ataque enfileirado ao iniciar um novo
            player.setVelocityX(0); // Para o movimento horizontal durante o ataque
        }
        else if (newState === 'dash') {
            player.body.setAllowGravity(false); // Remove gravidade durante o dash
            player.setVelocityY(0); 

            // Aplica velocidade horizontal do dash
            const dashSpeed = player.flipX ? -650 : 650; // Dash na direção que o player está olhando
            player.setVelocityX(dashSpeed);
            player.dashTimer = 400; // Duração do dash em ms
        }
        else if (newState === 'jump_up') {
            player.setVelocityY(-600); // Força do pulo
        }
        else if (newState === 'death') {
            player.setVelocity(0);
            // player.body.enable = false; // Desabilita o corpo físico se quiser que ele pare de colidir
        }
    }
}
