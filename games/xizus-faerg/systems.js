
        function resize() {
            if (currentScreen !== 'game-container') return;
            const container = document.getElementById('game-wrapper');
            if (!container) return;

            const dpr = window.devicePixelRatio || 1;
            const maxW = container.clientWidth;
            const maxH = container.clientHeight;

            cellSize = Math.min(maxW / GRID_WIDTH, maxH / GRID_HEIGHT);

            const logicalWidth = cellSize * GRID_WIDTH;
            const logicalHeight = cellSize * GRID_HEIGHT;

            canvas.width = logicalWidth * dpr;
            canvas.height = logicalHeight * dpr;
            canvas.style.width = `${logicalWidth}px`;
            canvas.style.height = `${logicalHeight}px`;

            ctx.scale(dpr, dpr);
        }

        window.addEventListener('resize', resize);

        function initDevPanel() {
            const panel = document.getElementById('dev-panel');
            if (!DEV_MODE.active) { panel.classList.add('hidden'); return; }
            panel.classList.remove('hidden');
            renderDevUpgrades();
        }

        function devAddMoney() {
            money += 10000;
            updateUI();
        }

        function devAddCrystals() {
            playerCrystals += 1000;
            saveProgression();
        }

        function devUnlockAll() {
            globalUpgrades.unlockPlasma = true;
            globalUpgrades.unlockBooster = true;
            selectedInventory = ['basic', 'fast', 'venom', 'pulseGate'];
            saveProgression();
            initInventoryUI(); renderTowerButtons();
        }

        function devSkipWave() {
            if (!gameActive) return;
            enemies = [];
            wave++;
            spawnWave();
            updateUI();
        }

        function devToggleGod() {
            DEV_MODE.godMode = !DEV_MODE.godMode;
            document.getElementById('dev-god-btn').innerText = `GOD MODE: ${DEV_MODE.godMode ? 'ON' : 'OFF'}`;
            if (DEV_MODE.godMode) lives = Math.max(lives, 9999);
        }

        function devAdjustUpgrade(key, delta) {
            const meta = UPGRADE_METADATA.find(u => u.key === key);
            if (!meta) return;
            if (typeof globalUpgrades[key] === 'boolean') {
                globalUpgrades[key] = delta > 0 ? true : false;
            } else {
                globalUpgrades[key] = Math.max(0, Math.min(meta.max, globalUpgrades[key] + delta));
            }
            saveProgression();
            renderDevUpgrades();
            if (currentScreen === 'shop-screen') renderShopUpgrades();
        }

        function renderDevUpgrades() {
            const container = document.getElementById('dev-upgrades');
            if (!container) return;
            container.innerHTML = '';
            UPGRADE_METADATA.forEach(upg => {
                const isBool = upg.max === 1;
                const val = globalUpgrades[upg.key];
                const row = document.createElement('div');
                row.className = 'flex justify-between items-center gap-1';
                row.innerHTML = `
                    <span class="truncate">${upg.title}</span>
                    <span class="flex items-center gap-0.5 shrink-0">
                        <button class="bg-red-950/60 border border-red-500/40 rounded px-1" onclick="devAdjustUpgrade('${upg.key}', -1)">-</button>
                        <span class="w-4 text-center">${isBool ? (val ? '✓' : '✗') : val}</span>
                        <button class="bg-green-950/60 border border-green-500/40 rounded px-1" onclick="devAdjustUpgrade('${upg.key}', 1)">+</button>
                    </span>
                `;
                container.appendChild(row);
            });
        }

        function init() {
            initInventoryUI(); renderTowerButtons(); updateMetaDisplays();
            initDevPanel();

            canvas.addEventListener('mousemove', e => {
                const rect = canvas.getBoundingClientRect();
                mouseGridX = Math.floor((e.clientX - rect.left) / cellSize);
                mouseGridY = Math.floor((e.clientY - rect.top) / cellSize);
            });
            canvas.addEventListener('mouseleave', () => { mouseGridX = -1; mouseGridY = -1; });

            document.body.addEventListener('click', (e) => {
                if(!e.target.closest('canvas') && !e.target.closest('.tower-btn') && !e.target.closest('#sell-panel') && !e.target.closest('#dev-panel')) {
                    selectedTowerType = null; activeSelectedTower = null;
                    document.querySelectorAll('.tower-btn').forEach(b => b.classList.remove('active'));
                    updateSellPanel();
                }
            });

            requestAnimationFrame(gameLoop);
        }

        function updateUI() {
            moneyDisplay.innerText = `$${Math.floor(money)}`;
            livesDisplay.innerText = Math.max(0, lives);
            const set = DIFFICULTY_SETTINGS[currentDifficulty];
            const maxLabel = set.maxWave === Infinity ? '∞' : set.maxWave;
            const nextWaveNum = Math.min(wave + 1, set.maxWave === Infinity ? wave + 1 : set.maxWave);
            waveNumSpan.innerText = `${nextWaveNum}/${maxLabel}`;

            if (lives <= 0 && gameActive) triggerGameOver(false);

            selectedInventory.forEach(id => {
                const btn = document.getElementById(`btn-${id}`);
                if (btn) btn.disabled = money < GAME_BALANCE.towers[id].cost;
            });
        }

        function triggerGameOver(isVictory) {
            gameActive = false;
            const report = document.getElementById('earnings-report');
            const overScreen = document.getElementById('game-over');
            const title = document.getElementById('defeat-title');
            const set = DIFFICULTY_SETTINGS[currentDifficulty];

            let crystalsEarned = Math.floor(wave * set.crystalMult);
            if (isVictory) crystalsEarned += 5;
            playerCrystals += crystalsEarned; saveProgression();

            if (isVictory) {
                // --- достижения: победа ---
                rkcUnlock('victory');
                if (currentDifficulty === 'HARD') rkcUnlock('hard_win');

                title.innerText = "ПОБЕДА"; title.className = "text-green-400 text-3xl font-black mb-1 tracking-widest";
                report.innerText = `СЕКТОР ЗАЩИЩЕН // Получено кристаллов: 💎 ${crystalsEarned}`;
            } else {
                title.innerText = "ЛИКВИДАЦИЯ"; title.className = "text-red-600 text-3xl font-black mb-1 tracking-widest";
                report.innerText = `ПОТЕРИ КРИТИЧЕСКИЕ // Кристаллы Ядра: 💎 ${crystalsEarned}`;
            }

            playSound('explosion'); overScreen.classList.remove('hidden');
        }

        function selectTower(type) {
            activeSelectedTower = null; updateSellPanel();
            selectedTowerType = (selectedTowerType === type) ? null : type;
            document.querySelectorAll('.tower-btn').forEach(b => b.classList.remove('active'));
            if (selectedTowerType) document.getElementById(`btn-${type}`).classList.add('active');
        }

        canvas.addEventListener('mousedown', e => { e.stopPropagation(); handleInput(e.clientX, e.clientY); });
        canvas.addEventListener('touchstart', e => {
            e.stopPropagation(); e.preventDefault(); handleInput(e.touches[0].clientX, e.touches[0].clientY);
        }, {passive: false});

        function handleInput(clientX, clientY) {
            if (!gameActive) return;
            const rect = canvas.getBoundingClientRect();
            const x = Math.floor((clientX - rect.left) / cellSize);
            const y = Math.floor((clientY - rect.top) / cellSize);
            if (x < 0 || x >= GRID_WIDTH || y < 0 || y >= GRID_HEIGHT) return;

            const existingTower = towers.find(t => t.gridX === x && t.gridY === y);

            if (selectedTowerType) {
                const onPath = isPointOnPath(x, y);
                if (!existingTower && !onPath && money >= GAME_BALANCE.towers[selectedTowerType].cost) {
                    money -= GAME_BALANCE.towers[selectedTowerType].cost;
                    const damageBonus = 1 + (globalUpgrades.damage * 0.1);
                    const baseT = GAME_BALANCE.towers[selectedTowerType];

                    towers.push({
                        gridX: x, gridY: y, x: (x + 0.5) * cellSize, y: (y + 0.5) * cellSize,
                        ...JSON.parse(JSON.stringify(baseT)), damage: baseT.damage * damageBonus,
                        cooldown: 0, heat: 0,
                        mgCurrentRate: baseT.maxFireRate || baseT.fireRate
                    });

                    // --- достижения: постройка ---
                    builtTowerTypes.add(selectedTowerType);
                    rkcUnlock('first_tower');
                    const allIds = Object.keys(GAME_BALANCE.towers);
                    if (allIds.every(id => builtTowerTypes.has(id))) rkcUnlock('arsenal');

                    selectedTowerType = null;
                    document.querySelectorAll('.tower-btn').forEach(b => b.classList.remove('active'));
                    updateUI(); playSound('pulse');
                }
            } else { activeSelectedTower = existingTower || null; updateSellPanel(); }
        }

        function updateSellPanel() {
            const panel = document.getElementById('sell-panel');
            if (activeSelectedTower) {
                const baseT = GAME_BALANCE.towers[activeSelectedTower.id];
                const refund = Math.floor(baseT.cost * 0.6);
                document.getElementById('sell-tower-name').innerText = baseT.name;
                document.getElementById('sell-tower-refund').innerText = `+$${refund}`;
                panel.classList.remove('hidden'); panel.classList.add('flex');
            } else {
                panel.classList.add('hidden'); panel.classList.remove('flex');
            }
        }

        function sellSelectedTower() {
            if (!activeSelectedTower) return;
            const baseT = GAME_BALANCE.towers[activeSelectedTower.id];
            const refund = Math.floor(baseT.cost * 0.6);
            money += refund;
            towers = towers.filter(t => t !== activeSelectedTower);
            activeSelectedTower = null;
            rkcUnlock('sold');
            updateSellPanel(); updateUI(); playSound('pulse');
        }

        function toggleAutoWave() {
            autoWaveEnabled = !autoWaveEnabled;
            const btn = document.getElementById('auto-wave-toggle');
            btn.innerText = `Авто: ${autoWaveEnabled ? 'Вкл' : 'Выкл'}`;
            btn.classList.toggle('text-emerald-400', autoWaveEnabled);
            btn.classList.toggle('border-emerald-500/50', autoWaveEnabled);
            btn.classList.toggle('text-slate-400', !autoWaveEnabled);
        }