
        /* ===== RKCPlay: API достижений ===== */
        function rkcUnlock(id){
            try{
                if(window.parent && window.parent.RKC && window.parent.RKC.unlock) window.parent.RKC.unlock(id);
                else if(window.parent && window.parent !== window)
                    window.parent.postMessage({type:'rkc:ach:unlock', id:id}, '*');
            }catch(e){}
        }

        const GAME_BALANCE = {
            towers: {
                basic: {
                    id: 'basic', family: 'Прямые', name: 'ПУЛЬСАР', cost: 75, range: 2.5, damage: 19.0, fireRate: 35,
                    color: '#00f2ff', type: 'single', desc: 'Универсальный пульсатор.'
                },
                fast: {
                    id: 'fast', family: 'Прямые', name: 'ЛАЗЕР', cost: 200, range: 2.4, damage: 7.0, fireRate: 8,
                    color: '#00ff66', type: 'single', desc: 'Прожигающий лазер.'
                },
                tesla: {
                    id: 'tesla', family: 'Энергетические', name: 'ТЕСЛА', cost: 250, range: 2.3, damage: 15.0, fireRate: 45,
                    color: '#b026ff', type: 'chain', desc: 'Цепь молний на 3 врага.'
                },
                mercenary: {
                    id: 'mercenary', family: 'Спавнеры', name: 'НАЕМНИК', cost: 350, range: 0, damage: 0, fireRate: 470,
                    color: '#facc15', type: 'spawner', desc: 'Пехота. Замедляет врагов на дороге.'
                },
                flamer: {
                    id: 'flamer', family: 'Огненные', name: 'ОГНЕМЕТ', cost: 300, range: 1.6, damage: 1.2, fireRate: 4,
                    color: '#ff5500', type: 'area', desc: 'Урон по площади. Бьёт больнее со временем.'
                },
                freezer: {
                    id: 'freezer', family: 'Ледяные', name: 'КРИО-ЛУЧ', cost: 150, range: 2.2, damage: 0.5, fireRate: 15,
                    color: '#00e5ff', type: 'slow', desc: 'Крио-замедление на 55%. Время заморозки: 1.5 сек.'
                },
                plasma: {
                    id: 'plasma', family: 'Взрывные', name: 'ПЛАЗМА', cost: 420, range: 3.6, damage: 75.0, fireRate: 110,
                    color: '#ff0077', type: 'mortar', desc: 'Тяжелая мортира. Большой урон взрывом.'
                },
                booster: {
                    id: 'booster', family: 'Поддержка', name: 'БУСТЕР', cost: 280, range: 1.6, damage: 0, fireRate: 0,
                    color: '#ffea00', type: 'boost', desc: 'Увеличивает урон союзников в радиусе на +30%.'
                },
                sniper: {
                    id: 'sniper', family: 'Прямые', name: 'СНАЙПЕР', cost: 480, range: 5.0, damage: 150.0, fireRate: 200,
                    color: '#ff003c', type: 'sniper', desc: 'Рельсотрон. Приоритет: Медики -> Боссы -> Танки.'
                },
                farm: {
                    id: 'farm', family: 'Экономические', name: 'ФЕРМА', cost: 250, range: 0, damage: 0, fireRate: 0,
                    color: '#22c55e', type: 'farm', income: 60,
                    desc: 'Не атакует. Даёт +60 кредитов в начале каждой новой волны.'
                },
                mg: {
                    id: 'mg', family: 'Прямые', name: 'ПУЛЕМЕТ', cost: 320, range: 3.0, damage: 10.0,
                    fireRate: 20, maxFireRate: 150, rampStep: 20, coolStep: 5,
                    color: '#f97316', type: 'mg',
                    desc: 'Бьёт по самому слабому по ХП врагу. Разгоняется в бою, простой сбрасывает скорострельность.'
                },
                venom: { id:'venom', family:'Ядовитые', name:'ТОКСИЧНЫЙ РАСПЫЛИТЕЛЬ', cost:390, range:2.7, damage:1.1, fireRate:28, color:'#84cc16', type:'poison', desc:'Накладывает яд: периодический урон в течение 3 секунд.' },
                cryoMine: { id:'cryoMine', family:'Ледяные', name:'КРИО-МИНА', cost:360, range:1.9, damage:24, fireRate:75, color:'#67e8f9', type:'mine', desc:'Подрывает ближайшую группу и ненадолго замедляет её.' },
                pulseGate: { id:'pulseGate', family:'Оборотные', name:'ИМПУЛЬСНЫЕ ВОРОТА', cost:440, range:2.1, damage:8, fireRate:32, chainTargets:5, color:'#a78bfa', type:'chain', desc:'Разветвлённый импульс поражает до пяти целей.' },
                longshot: { id:'longshot', family:'Прямые', name:'ДАЛЬНОБОЙ', cost:620, range:6.2, damage:190, fireRate:240, color:'#fb7185', type:'sniper', desc:'Экстремальная дальность и тяжёлый точечный выстрел.' },
                arc: { id:'arc', family:'Энергетические', name:'ДУГОВОЙ РАЗРЯД', cost:510, range:2.8, damage:11, fireRate:38, chainTargets:4, color:'#c084fc', type:'chain', desc:'Быстро перебрасывает электрический разряд между четырьмя целями.' },
                inferno: { id:'inferno', family:'Огненные', name:'ИНФЕРНО', cost:540, range:2.0, damage:1.8, fireRate:5, color:'#f97316', type:'area', desc:'Широкий огненный конус с высоким постоянным уроном.' },
                siege: { id:'siege', family:'Взрывные', name:'ОСАДНАЯ ПУШКА', cost:690, range:4.2, damage:112, fireRate:155, color:'#e879f9', type:'mortar', desc:'Медленный артиллерийский залп с мощным взрывом.' },
                scout: { id:'scout', family:'Прямые', name:'РАЗВЕДЧИК', cost:125, range:3.1, damage:10, fireRate:13, color:'#38bdf8', type:'single', desc:'Дешёвая башня для ранней обороны и длинных линий.' },
                barrage: { id:'barrage', family:'Прямые', name:'БАРРАЖ', cost:470, range:3.4, damage:7.5, fireRate:14, maxFireRate:110, rampStep:16, coolStep:4, color:'#fb923c', type:'mg', desc:'Длительная очередь с постепенным разгоном.' },
                relay: { id:'relay', family:'Поддержка', name:'РЕТРАНСЛЯТОР', cost:390, range:2.2, damage:0, fireRate:0, color:'#facc15', type:'boost', desc:'Расширенная зона поддержки соседних башен.' },
                droneBay: { id:'droneBay', family:'Спавнеры', name:'АНГАР ДРОНОВ', cost:560, range:0, damage:0, fireRate:390, color:'#fde047', type:'spawner', desc:'Выпускает быстрые отряды перехвата на маршрут.' }
            },
            mercenaries: {
                baseHp: 50.25,
                hpScaling: 8.55,
                speed: 0.026,
                damage: 2.0,
                damageScaling: 0.25
            },
            enemies: {
                baseHp: 50.0,
                hpScaling: 42.0,
                baseSpeed: 0.018,
                speedScaling: 0.0006,
                baseReward: 15.0,
                rewardScaling: 1.5
            }
        };

        const DEV_MODE = { active: false, godMode: false };

        let audioCtx = null;
        let isMuted = false;

        function initAudio() {
            if (!audioCtx) {
                audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            }
        }

        function unlockAudio() {
            initAudio();
            if (audioCtx && audioCtx.state === 'suspended') {
                audioCtx.resume();
            }
            document.body.removeEventListener('click', unlockAudio);
            document.body.removeEventListener('touchstart', unlockAudio);
        }
        document.body.addEventListener('click', unlockAudio);
        document.body.addEventListener('touchstart', unlockAudio);

        function toggleMute() {
            isMuted = !isMuted;
            document.getElementById('sound-toggle').innerText = isMuted ? "🔇 ЗВУК: ВЫКЛ" : "🔊 ЗВУК: ВКЛ";
            initAudio();
        }

        function playSound(type) {
            if (isMuted) return;
            initAudio();
            if (!audioCtx || audioCtx.state === 'suspended') return;

            try {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.connect(gain); gain.connect(audioCtx.destination);
                const now = audioCtx.currentTime;

                if (type === 'laser') {
                    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(600, now);
                    osc.frequency.exponentialRampToValueAtTime(120, now + 0.15);
                    gain.gain.setValueAtTime(0.1, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
                    osc.start(now); osc.stop(now + 0.15);
                } else if (type === 'pulse') {
                    osc.type = 'triangle'; osc.frequency.setValueAtTime(300, now);
                    osc.frequency.exponentialRampToValueAtTime(50, now + 0.2);
                    gain.gain.setValueAtTime(0.15, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
                    osc.start(now); osc.stop(now + 0.2);
                } else if (type === 'tesla') {
                    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(1100, now);
                    gain.gain.setValueAtTime(0.06, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.09);
                    osc.start(now); osc.stop(now + 0.09);
                } else if (type === 'plasma') {
                    osc.type = 'sine'; osc.frequency.setValueAtTime(150, now);
                    osc.frequency.exponentialRampToValueAtTime(20, now + 0.45);
                    gain.gain.setValueAtTime(0.3, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);
                    osc.start(now); osc.stop(now + 0.45);
                } else if (type === 'freeze') {
                    osc.type = 'sine'; osc.frequency.setValueAtTime(400, now);
                    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.25);
                    gain.gain.setValueAtTime(0.12, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
                    osc.start(now); osc.stop(now + 0.25);
                } else if (type === 'explosion') {
                    osc.type = 'triangle'; osc.frequency.setValueAtTime(180, now);
                    gain.gain.setValueAtTime(0.35, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
                    osc.start(now); osc.stop(now + 0.35);
                } else if (type === 'damage') {
                    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(100, now);
                    gain.gain.setValueAtTime(0.25, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
                    osc.start(now); osc.stop(now + 0.25);
                }
            } catch (e) {}
        }

        const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');
        const moneyDisplay = document.getElementById('money-display');
        const livesDisplay = document.getElementById('lives-display');
        const nextWaveBtn = document.getElementById('next-wave-btn');
        const waveNumSpan = document.getElementById('wave-num');
        const inventoryModal = document.getElementById('inventory-modal');
        const inventoryList = document.getElementById('inventory-list');
        const towerSlots = document.getElementById('tower-slots');

        const GRID_WIDTH = 10;
        const GRID_HEIGHT = 15;
        let cellSize = 0;

        let playerCrystals = 0;
        try {
            playerCrystals = parseInt(localStorage.getItem('faerg_crystals')) || 0;
        } catch (e) {
            playerCrystals = 0;
        }

        let globalUpgrades = { damage: 0, lives: 0, gold: 0, unlockPlasma: false, unlockBooster: false };
        try {
            const saved = localStorage.getItem('faerg_upgrades');
            if (saved) {
                globalUpgrades = JSON.parse(saved);
            }
        } catch (e) {
            console.warn("Ошибка загрузки сохранений. Сброшено по умолчанию.", e);
        }

        function saveProgression() {
            localStorage.setItem('faerg_crystals', playerCrystals);
            localStorage.setItem('faerg_upgrades', JSON.stringify(globalUpgrades));
            updateMetaDisplays();
        }

        function updateMetaDisplays() {
            document.getElementById('meta-crystal-display').innerText = `💎 ${playerCrystals}`;
            document.getElementById('shop-crystal-display').innerText = `💎 ${playerCrystals}`;
        }

        let currentDifficulty = 'NORMAL';
        const DIFFICULTY_SETTINGS = {
            EASY: { name: 'Легко', hpMult: 0.7, goldMult: 1.25, startGold: 1000, startLives: 35, crystalMult: 0.7, maxWave: 30 },
            NORMAL: { name: 'Нормально', hpMult: 1.0, goldMult: 1.0, startGold: 800, startLives: 25, crystalMult: 1.0, maxWave: 40 },
            HARD: { name: 'Сложно', hpMult: 1.5, goldMult: 0.75, startGold: 600, startLives: 15, crystalMult: 1.8, maxWave: 50 },
            INFINITE: { name: 'Бездна', hpMult: 1.0, goldMult: 1.0, startGold: 750, startLives: 1, crystalMult: 2.5, maxWave: Infinity }
        };

        let money = 800; let lives = 25; let wave = 0;
        let waveSpawningDone = true; let autoWaveEnabled = false; let autoWaveScheduled = false;
        let gameActive = false; let currentScreen = 'main-menu';
        let selectedTowerType = null; let activeSelectedTower = null;
        let mouseGridX = -1; let mouseGridY = -1; let screenShake = 0;

        let enemies = []; let towers = []; let projectiles = [];
        let particles = []; let allies = []; let damagePopups = [];

        let path = [
            {x: 1, y: 0}, {x: 1, y: 3}, {x: 8, y: 3}, {x: 8, y: 6},
            {x: 2, y: 6}, {x: 2, y: 10}, {x: 7, y: 10}, {x: 7, y: 14}
        ];

        const MAPS = {
            frontier: { name: 'Фронтир Фаэрга', path: path },
            switchback: { name: 'Перекрёсток', path: [
                {x:0,y:1},{x:4,y:1},{x:4,y:4},{x:9,y:4},{x:9,y:8},{x:1,y:8},{x:1,y:12},{x:7,y:12},{x:7,y:14}
            ]},
            spiral: { name: 'Спиральный узел', path: [
                {x:8,y:0},{x:8,y:2},{x:2,y:2},{x:2,y:5},{x:7,y:5},{x:7,y:8},{x:1,y:8},{x:1,y:12},{x:8,y:12},{x:8,y:14}
            ]}
        };
        let selectedMapId = 'frontier';
        let gameMode = 'STANDARD';
        function selectMap(id) {
            if (!MAPS[id]) return;
            selectedMapId = id;
            path = MAPS[id].path.map(p => ({x:p.x,y:p.y}));
            document.querySelectorAll('[data-map]').forEach(el => el.classList.toggle('ring-2', el.dataset.map === id));
            document.querySelectorAll('[data-map]').forEach(el => el.classList.toggle('ring-cyan-400', el.dataset.map === id));
        }
        function selectMode(id) {
            if (!['STANDARD','RUSH','BOSS_RUSH'].includes(id)) return;
            gameMode = id;
            document.querySelectorAll('[data-mode]').forEach(el => el.classList.toggle('ring-2', el.dataset.mode === id));
            document.querySelectorAll('[data-mode]').forEach(el => el.classList.toggle('ring-fuchsia-400', el.dataset.mode === id));
        }

        let selectedInventory = ['basic', 'fast', 'mercenary', 'sniper'];
        const builtTowerTypes = new Set();

        const UPGRADE_METADATA = [
            { key: 'damage', title: 'Питание Резонаторов', max: 5, baseCost: 5, stepCost: 5, desc: 'Повышает урон всех башен на +10% за уровень.' },
            { key: 'lives', title: 'Щиты Базы', max: 5, baseCost: 3, stepCost: 3, desc: 'Добавляет +2 жизни к стартовому запасу.' },
            { key: 'gold', title: 'Субсидии Командования', max: 5, baseCost: 4, stepCost: 4, desc: 'Дает +$50 стартового бюджета на операцию.' },
            { key: 'unlockPlasma', title: 'Технология «ПЛАЗМА»', max: 1, baseCost: 10, stepCost: 0, desc: 'Разблокирует тяжелую плазменную мортиру.' },
            { key: 'unlockBooster', title: 'Технология «БУСТЕР»', max: 1, baseCost: 12, stepCost: 0, desc: 'Дает доступ к бустеру урона башен.' }
        ];