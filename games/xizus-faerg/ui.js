
        function showScreen(screenId) {
            const screens = ['main-menu', 'world-select', 'shop-screen', 'help-screen', 'game-container'];
            screens.forEach(id => {
                const el = document.getElementById(id);
                if (el) {
                    if (id === screenId) {
                        el.classList.remove('hidden');
                        el.classList.add('flex');
                    } else {
                        el.classList.add('hidden');
                        el.classList.remove('flex');
                    }
                }
            });

            currentScreen = screenId;
            if (screenId === 'shop-screen') renderShopUpgrades();
            if (screenId === 'game-container') setTimeout(resize, 60);
            updateMetaDisplays();
        }

        function renderShopUpgrades() {
            const list = document.getElementById('shop-upgrades-list');
            list.innerHTML = '';

            UPGRADE_METADATA.forEach(upg => {
                const isBool = upg.max === 1;
                const currentVal = globalUpgrades[upg.key];
                const isMax = isBool ? currentVal === true : currentVal >= upg.max;
                const cost = isBool ? upg.baseCost : (upg.baseCost + currentVal * upg.stepCost);

                const div = document.createElement('div');
                div.className = 'p-2.5 bg-slate-900 border border-slate-800 rounded-lg flex justify-between items-center gap-2';

                let progBar = '';
                if (!isBool) {
                    progBar = `<div class="flex gap-1 mt-1">`;
                    for (let i = 1; i <= upg.max; i++) {
                        progBar += `<div class="w-2.5 h-2 rounded-sm ${i <= currentVal ? 'bg-cyan-400' : 'bg-slate-800'}"></div>`;
                    }
                    progBar += `</div>`;
                } else {
                    progBar = `<span class="text-[9px] font-bold ${currentVal ? 'text-cyan-400' : 'text-slate-500'}">${currentVal ? '[Открыто]' : '[Закрыто]'}</span>`;
                }

                div.innerHTML = `
                    <div class="max-w-[70%] text-left">
                        <h4 class="text-[11px] font-black text-white uppercase tracking-wide">${upg.title}</h4>
                        <p class="text-[9px] text-slate-400 mt-0.5 leading-tight">${upg.desc}</p>
                        ${progBar}
                    </div>
                    <button onclick="buyUpgrade('${upg.key}', ${cost}, ${isMax})" ${isMax ? 'disabled' : ''} class="px-2.5 py-1.5 rounded font-black text-[9px] uppercase tracking-wider shrink-0 ${isMax ? 'bg-slate-800 text-slate-500' : 'bg-yellow-500 text-black hover:bg-yellow-400'}">
                        ${isMax ? 'МАКС' : `💎 ${cost}`}
                    </button>
                `;
                list.appendChild(div);
            });
            updateMetaDisplays();
        }

        function buyUpgrade(key, cost, isMax) {
            if (isMax || playerCrystals < cost) { playSound('damage'); return; }
            playerCrystals -= cost;
            if (typeof globalUpgrades[key] === 'boolean') globalUpgrades[key] = true;
            else globalUpgrades[key]++;
            saveProgression(); renderShopUpgrades(); playSound('freeze');
        }

        function resetUpgrades() {
            if (confirm("Сбросить все технологии? Ваши кристаллы пропадут!")) {
                globalUpgrades = { damage: 0, lives: 0, gold: 0, unlockPlasma: false, unlockBooster: false };
                saveProgression(); renderShopUpgrades();
            }
        }

        function selectDifficulty(diff) {
            currentDifficulty = diff;
            const set = DIFFICULTY_SETTINGS[diff];

            money = set.startGold + (globalUpgrades.gold * 50);
            lives = set.startLives + (globalUpgrades.lives * 2);
            wave = 0; enemies = []; towers = []; projectiles = []; particles = []; allies = []; damagePopups = [];
            waveSpawningDone = true; autoWaveScheduled = false;

            document.getElementById('difficulty-badge').innerText = `СЕКТОР: ${set.name} // БЮДЖЕТ`;
            document.getElementById('defeat-title').innerText = "ЛИКВИДАЦИЯ";
            document.getElementById('defeat-title').className = "text-red-600 text-3xl font-black mb-1 tracking-widest";

            initInventoryUI(); renderTowerButtons();
            showScreen('game-container');
            gameActive = true;
            activeSelectedTower = null; updateSellPanel();
            updateUI();
        }

        function exitToMenu() {
            gameActive = false; document.getElementById('game-over').classList.add('hidden'); showScreen('main-menu');
        }

        function resetGameAndStart() {
            document.getElementById('game-over').classList.add('hidden'); selectDifficulty(currentDifficulty);
        }

        function initInventoryUI() {
            inventoryList.innerHTML = '';
            Object.values(GAME_BALANCE.towers).sort((a, b) => (a.family || '').localeCompare(b.family || '')).forEach(t => {
                if (t.id === 'plasma' && !globalUpgrades.unlockPlasma) return;
                if (t.id === 'booster' && !globalUpgrades.unlockBooster) return;

                const isSelected = selectedInventory.includes(t.id);
                const div = document.createElement('div');
                div.className = `p-2 rounded bg-slate-900 border flex justify-between items-center cursor-pointer ${isSelected ? 'border-cyan-500 bg-cyan-950/20' : 'border-slate-800'}`;
                div.innerHTML = `
                    <div class="flex flex-col text-left">
                        <span class="text-xs font-bold text-slate-200">${t.name}</span>
                        <span class="text-[8px] uppercase tracking-wider text-cyan-400/80">${t.family || "Базовые"}</span>
                        <span class="text-[9px] text-slate-400">${t.desc}</span>
                    </div>
                    <div class="text-[10px] font-mono text-yellow-400 font-bold">$${t.cost}</div>
                `;
                div.onclick = () => {
                    if (selectedInventory.includes(t.id)) {
                        if (selectedInventory.length > 1) selectedInventory = selectedInventory.filter(id => id !== t.id);
                    } else if (selectedInventory.length < 4) {
                        selectedInventory.push(t.id);
                    }
                    initInventoryUI(); renderTowerButtons();
                };
                inventoryList.appendChild(div);
            });
        }

        function renderTowerButtons() {
            towerSlots.querySelectorAll('.tower-btn').forEach(b => b.remove());
            selectedInventory.forEach(id => {
                const t = GAME_BALANCE.towers[id];
                const btn = document.createElement('button');
                btn.id = `btn-${t.id}`;
                btn.className = 'tower-btn rounded-lg flex flex-col items-center justify-center h-11 md:h-14 transition-all p-1';
                btn.onclick = (e) => { e.stopPropagation(); selectTower(t.id); };
                btn.innerHTML = `<span class="tracking-tight text-[9px] md:text-[11px] font-black uppercase leading-tight">${t.name}</span><span class="text-[7px] opacity-70 uppercase">${t.family || "Базовые"}</span><span class="text-[9px] font-mono opacity-90 font-bold mt-0.5">$${t.cost}</span>`;
                towerSlots.insertBefore(btn, nextWaveBtn);
            });
            updateUI();
        }

        function toggleInventory() {
            const modal = document.getElementById('inventory-modal');
            if (modal.classList.contains('hidden')) {
                modal.classList.remove('hidden'); modal.classList.add('flex'); gameActive = false;
            } else {
                modal.classList.add('hidden'); modal.classList.remove('flex'); gameActive = true;
            }
        }