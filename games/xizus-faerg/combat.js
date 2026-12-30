
        function isPointOnPath(x, y) {
            for (let i = 1; i < path.length; i++) {
                const p1 = path[i-1], p2 = path[i];
                if (x >= Math.min(p1.x, p2.x) && x <= Math.max(p1.x, p2.x) &&
                    y >= Math.min(p1.y, p2.y) && y <= Math.max(p1.y, p2.y)) return true;
            }
            return false;
        }

        nextWaveBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const set = DIFFICULTY_SETTINGS[currentDifficulty];
            if (enemies.length === 0 && gameActive && wave < set.maxWave) { wave++; spawnWave(); }
        });

        function spawnWave() {
            const set = DIFFICULTY_SETTINGS[currentDifficulty];
            const infiniteMultiplier = currentDifficulty === 'INFINITE' ? Math.pow(1.15, wave) : 1;
            const isBossWave = wave > 0 && wave % (gameMode === 'BOSS_RUSH' ? 5 : 10) === 0;
            const count = isBossWave ? 1 : Math.ceil((6 + wave * 3) * (gameMode === 'RUSH' ? 1.5 : 1));
            waveSpawningDone = false;
            if (count === 0) waveSpawningDone = true;

            const farms = towers.filter(t => t.type === 'farm');
            if (farms.length > 0) {
                let farmIncome = 0;
                farms.forEach(t => { farmIncome += (t.income || 60); createDamagePopup(t.x, t.y, `+${t.income || 60}`, '#22c55e'); });
                money += farmIncome; updateUI();
            }

            let extraBossSlots = new Set();
            if (wave > 30 && !isBossWave) {
                const bossCount = Math.min(count, 1 + Math.floor(Math.random() * 3));
                while (extraBossSlots.size < bossCount) {
                    extraBossSlots.add(Math.floor(Math.random() * count));
                }
            }

            for (let i = 0; i < count; i++) {
                setTimeout(() => {
                    if (i === count - 1) waveSpawningDone = true;
                    if (lives <= 0 || !gameActive) return;
                    let type = 'drone';
                    if (isBossWave) type = 'boss';
                    else if (extraBossSlots.has(i)) type = 'boss';
                    else {
                        const roll = Math.random();
                        if (wave > 2 && roll < 0.20) type = 'car';
                        else if (wave > 4 && roll > 0.88) type = 'healer';
                        else if (wave > 6 && roll > 0.70 && roll <= 0.82) type = 'tank';
                        else if (wave > 8 && roll > 0.55 && roll <= 0.70) type = 'runner';
                        else if (wave > 12 && roll > 0.82 && roll <= 0.88) type = 'jammer';
                    }

                    const e = {
                        x: (path[0].x + 0.5) * cellSize, y: (path[0].y + 0.5) * cellSize, targetNode: 1,
                        hp: (GAME_BALANCE.enemies.baseHp + wave * GAME_BALANCE.enemies.hpScaling) * set.hpMult * infiniteMultiplier,
                        reward: (GAME_BALANCE.enemies.baseReward + wave * GAME_BALANCE.enemies.rewardScaling) * set.goldMult,
                        speed: (GAME_BALANCE.enemies.baseSpeed + wave * GAME_BALANCE.enemies.speedScaling) * cellSize,
                        size: cellSize * 0.35, type, slowTimer: 0
                    };

                    if (type === 'car') { e.speed *= 1.8; e.hp *= 0.8; }
                    else if (type === 'tank') { e.hp *= 4.5; e.speed *= 0.5; e.size *= 1.35; }
                    else if (type === 'healer') { e.hp *= 1.0; e.speed *= 0.9; e.size *= 1.1; }
                    else if (type === 'runner') { e.hp *= 0.55; e.speed *= 1.65; e.size *= 0.82; e.reward *= 1.25; }
                    else if (type === 'jammer') { e.hp *= 2.2; e.speed *= 0.72; e.size *= 1.15; e.jammer = true; }
                    else if (type === 'boss') { e.hp *= 15; e.speed = 0.01 * cellSize; e.size = cellSize * 0.7; e.reward *= 10; }

                    e.maxHp = e.hp; enemies.push(e);
                }, i * (gameMode === 'RUSH' ? 420 : 750));
            }
        }

        function spawnMercenary(tower) {
            let closestNode = 0; let minDist = Infinity;
            path.forEach((p, idx) => {
                const d = Math.sqrt(((p.x+0.5)*cellSize - tower.x)**2 + ((p.y+0.5)*cellSize - tower.y)**2);
                if (d < minDist) { minDist = d; closestNode = idx; }
            });

            const mercConf = GAME_BALANCE.mercenaries;

            allies.push({
                x: (path[closestNode].x + 0.5) * cellSize, y: (path[closestNode].y + 0.5) * cellSize,
                targetNode: Math.max(0, closestNode - 1),
                hp: mercConf.baseHp + wave * mercConf.hpScaling,
                maxHp: mercConf.baseHp + wave * mercConf.hpScaling,
                speed: mercConf.speed * cellSize,
                damage: mercConf.damage + (wave * mercConf.damageScaling),
                size: cellSize * 0.25
            });
        }

        function createDamagePopup(x, y, text, color = '#ff3333') {
            damagePopups.push({ x: x + (Math.random() - 0.5) * 10, y: y - 10, text, color, life: 1.0 });
        }

        let devFrameCount = 0;
        let devFpsAccum = performance.now();

        function gameLoop() {
            if (DEV_MODE.active) {
                devFrameCount++;
                const now = performance.now();
                if (now - devFpsAccum >= 500) {
                    const fps = Math.round((devFrameCount * 1000) / (now - devFpsAccum));
                    const fpsEl = document.getElementById('dev-fps');
                    if (fpsEl) fpsEl.innerText = `FPS: ${fps}`;
                    devFrameCount = 0; devFpsAccum = now;
                }
            }
            if (gameActive) {
                if (screenShake > 0) screenShake -= 0.1;

                for (let i = enemies.length - 1; i >= 0; i--) {
                    const e = enemies[i];
                    let actualSpeed = e.speed;
                    if (e.slowTimer > 0) { e.slowTimer--; actualSpeed *= 0.45; }
                    if (e.poisonTimer > 0) { e.poisonTimer--; if (e.poisonTimer % 30 === 0) { e.hp -= e.poisonDamage || 1; createParticles(e.x,e.y,2,'#84cc16'); } }

                    const blocker = allies.find(a => Math.sqrt((a.x - e.x)**2 + (a.y - e.y)**2) < cellSize * 0.45);
                    if (blocker) {
                        e.hp -= blocker.damage; blocker.hp -= (e.type === 'tank' ? 1.6 : 0.8);
                        if (Math.random() < 0.15) createParticles(e.x, e.y, 1, '#ff3333');
                        continue;
                    }

                    const target = path[e.targetNode];
                    const tx = (target.x + 0.5) * cellSize, ty = (target.y + 0.5) * cellSize;
                    const dx = tx - e.x, dy = ty - e.y, dist = Math.sqrt(dx*dx + dy*dy);

                    if (dist < actualSpeed) {
                        e.targetNode++;
                        if (e.targetNode >= path.length) {
                            if (!DEV_MODE.godMode) {
                                lives -= (e.type === 'boss' ? 10 : (e.type === 'tank' ? 3 : 1));
                            }
                            screenShake = 4.0; playSound('damage'); enemies.splice(i, 1); updateUI();
                        }
                    } else { e.x += (dx/dist)*actualSpeed; e.y += (dy/dist)*actualSpeed; }

                    if (e.type === 'healer' && Math.random() < 0.05) {
                        enemies.forEach(other => {
                            if (other !== e && other.type !== 'healer' && Math.sqrt((other.x - e.x)**2 + (other.y - e.y)**2) < cellSize * 1.5) {
                                const heal = Math.min(other.maxHp - other.hp, other.maxHp * 0.08);
                                if (heal > 0) { other.hp += heal; createParticles(other.x, other.y, 2, '#39ff14'); }
                            }
                        });
                    }
                }

                for (let i = allies.length - 1; i >= 0; i--) {
                    const a = allies[i];
                    if (a.hp <= 0) { createParticles(a.x, a.y, 5, '#0088ff'); allies.splice(i, 1); continue; }

                    if (enemies.some(e => Math.sqrt((e.x - a.x)**2 + (e.y - a.y)**2) < cellSize * 0.45)) continue;

                    const target = path[a.targetNode];
                    const tx = (target.x + 0.5) * cellSize, ty = (target.y + 0.5) * cellSize;

                    if (a.targetNode === 0) {
                        const dx = tx - a.x, dy = ty - a.y, dist = Math.sqrt(dx*dx + dy*dy);
                        if (dist > 1) {
                            a.x += (dx/dist)*a.speed; a.y += (dy/dist)*a.speed;
                        }
                        continue;
                    }

                    const dx = tx - a.x, dy = ty - a.y, dist = Math.sqrt(dx*dx + dy*dy);
                    if (dist < a.speed) {
                        a.targetNode--;
                    } else {
                        a.x += (dx/dist)*a.speed; a.y += (dy/dist)*a.speed;
                    }
                }

                for (let i = enemies.length - 1; i >= 0; i--) {
                    if (enemies[i].hp <= 0) {
                        money += Math.floor(enemies[i].reward); createParticles(enemies[i].x, enemies[i].y, 8, '#ff4400');
                        if (enemies[i].type === 'boss') { screenShake = 8.0; playSound('explosion'); }
                        enemies.splice(i, 1); updateUI();
                    }
                }

                const boosterTowers = towers.filter(t => t.type === 'boost');

                towers.forEach(t => {
                    if (t.type === 'boost' || t.type === 'farm') return;
                    const isBoosted = boosterTowers.some(b => Math.sqrt((b.x - t.x)**2 + (b.y - t.y)**2) < b.range * cellSize);
                    const damageMultiplier = isBoosted ? 1.3 : 1.0;
                    const isJammed = enemies.some(e => e.jammer && Math.hypot(e.x - t.x, e.y - t.y) < cellSize * 1.15);
                    if (isJammed) { t.cooldown = Math.max(t.cooldown, 3); return; }

                    if (t.type === 'mg') {
                        const hasTargetNow = enemies.some(e => Math.sqrt((e.x-t.x)**2 + (e.y-t.y)**2) < t.range*cellSize);
                        if (!hasTargetNow) {
                            t.mgCurrentRate = Math.min(t.maxFireRate, (t.mgCurrentRate || t.maxFireRate) + t.coolStep);
                        }
                    }

                    t.cooldown--;
                    if (t.cooldown <= 0) {
                        const inRange = enemies.filter(e => Math.sqrt((e.x-t.x)**2 + (e.y-t.y)**2) < t.range*cellSize);

                        if (t.type === 'spawner') { spawnMercenary(t); t.cooldown = t.fireRate; }
                        else if (t.type === 'slow') {
                            const target = enemies.find(e => Math.sqrt((e.x-t.x)**2 + (e.y-t.y)**2) < t.range*cellSize && e.slowTimer <= 0);
                            if (target) {
                                target.slowTimer = 90; projectiles.push({ x: t.x, y: t.y, tx: target.x, ty: target.y, life: 6, color: t.color, type: 'beam' });
                                t.cooldown = t.fireRate; playSound('freeze');
                            }
                        } else if (t.type === 'poison') {
                            const target = inRange.find(e => (e.poisonTimer || 0) < 45);
                            if (target) { target.poisonTimer=180; target.poisonDamage=t.damage*damageMultiplier; projectiles.push({x:t.x,y:t.y,tx:target.x,ty:target.y,life:7,color:t.color,type:'beam'}); createParticles(target.x,target.y,3,'#84cc16'); t.cooldown=t.fireRate; }
                        } else if (t.type === 'mine') {
                            if (inRange.length > 0) { const target=inRange[0]; enemies.forEach(e => { if(Math.hypot(e.x-target.x,e.y-target.y)<cellSize*1.05){ e.hp-=t.damage*damageMultiplier; e.slowTimer=Math.max(e.slowTimer||0,55); createParticles(e.x,e.y,4,'#67e8f9'); } }); projectiles.push({x:target.x,y:target.y,life:12,color:t.color,type:'flame',r:cellSize*1.05}); t.cooldown=t.fireRate; }
                        } else if (t.type === 'sniper') {
                            const targetsInRange = enemies.filter(e => Math.sqrt((e.x-t.x)**2 + (e.y-t.y)**2) < t.range*cellSize);
                            if (targetsInRange.length > 0) {
                                let target = null;
                                target = targetsInRange.find(e => e.type === 'healer');
                                if (!target) target = targetsInRange.find(e => e.type === 'boss');
                                if (!target) target = targetsInRange.find(e => e.type === 'tank');
                                if (!target) {
                                    targetsInRange.sort((a, b) => b.hp - a.hp);
                                    target = targetsInRange[0];
                                }

                                if (target) {
                                    const currentDamage = t.damage * damageMultiplier;
                                    projectiles.push({
                                        x: t.x, y: t.y, tx: target.x, ty: target.y,
                                        life: 6, color: t.color, type: 'rail'
                                    });
                                    target.hp -= currentDamage;
                                    createDamagePopup(target.x, target.y, Math.floor(currentDamage), t.color);
                                    playSound('plasma');
                                    t.cooldown = t.fireRate;
                                }
                            }
                        } else if (t.type === 'mortar') {
                            const target = enemies.find(e => Math.sqrt((e.x-t.x)**2 + (e.y-t.y)**2) < t.range*cellSize);
                            if (target) {
                                projectiles.push({ x: t.x, y: t.y, tx: target.x, ty: target.y, life: 30, maxLife: 30, damage: t.damage * damageMultiplier, color: t.color, type: 'ball' });
                                t.cooldown = t.fireRate; playSound('plasma');
                            }
                        } else if (t.type === 'area') {
                            if (inRange.length > 0) {
                                t.heat = Math.min(10, t.heat + 0.1); const currentDamage = (t.damage + t.heat * 0.15) * damageMultiplier;
                                inRange.forEach(e => { e.hp -= currentDamage; if (Math.random() < 0.2) createDamagePopup(e.x, e.y, Math.floor(currentDamage), '#ff7700'); });
                                projectiles.push({ x: t.x, y: t.y, life: 10, color: t.color, type: 'flame', angle: Math.random()*Math.PI*2, r: t.range*cellSize });
                                t.cooldown = t.fireRate;
                            } else { t.heat = Math.max(0, t.heat - 0.1); }
                        } else if (t.type === 'chain') {
                            if (inRange.length > 0) {
                                inRange.slice(0, t.chainTargets || 3).forEach(e => {
                                    const currentDamage = t.damage * damageMultiplier; e.hp -= currentDamage;
                                    createDamagePopup(e.x, e.y, Math.floor(currentDamage), t.color);
                                    projectiles.push({ x: t.x, y: t.y, tx: e.x, ty: e.y, life: 4, color: t.color, type: 'bolt' });
                                });
                                t.cooldown = t.fireRate; playSound('tesla');
                            }
                        } else if (t.type === 'mg') {
                            if (inRange.length > 0) {
                                const target = inRange.reduce((a, b) => a.hp < b.hp ? a : b);
                                const currentDamage = t.damage * damageMultiplier;
                                target.hp -= currentDamage;
                                createDamagePopup(target.x, target.y, Math.floor(currentDamage), t.color);
                                projectiles.push({ x: t.x, y: t.y, tx: target.x, ty: target.y, life: 3, color: t.color, type: 'bolt' });
                                t.mgCurrentRate = Math.max(t.fireRate, (t.mgCurrentRate || t.maxFireRate) - t.rampStep);
                                t.cooldown = t.mgCurrentRate;
                                playSound('laser');
                            }
                        } else {
                            const target = enemies.find(e => Math.sqrt((e.x-t.x)**2 + (e.y-t.y)**2) < t.range*cellSize);
                            if (target) {
                                const currentDamage = t.damage * damageMultiplier;
                                projectiles.push({ x: t.x, y: t.y, target, speed: cellSize*0.35, damage: currentDamage, color: t.color, type: 'bullet' });
                                t.cooldown = t.fireRate; playSound(t.id === 'fast' ? 'laser' : 'pulse');
                            }
                        }
                    }
                });

                for (let i = projectiles.length-1; i >= 0; i--) {
                    const p = projectiles[i];
                    if (p.type === 'bullet') {
                        if (!enemies.includes(p.target)) { projectiles.splice(i, 1); continue; }
                        const dx = p.target.x - p.x, dy = p.target.y - p.y, dist = Math.sqrt(dx*dx+dy*dy);
                        if (dist < p.speed) {
                            p.target.hp -= p.damage; createDamagePopup(p.target.x, p.target.y, Math.floor(p.damage), p.color);
                            if (p.target.type === 'boss' && Math.random() < 0.12) spawnBossShieldDrone(p.target);
                            projectiles.splice(i, 1);
                        } else { p.x += (dx/dist)*p.speed; p.y += (dy/dist)*p.speed; }
                    } else if (p.type === 'ball') {
                        p.life--; const progress = (p.maxLife - p.life) / p.maxLife;
                        const currentX = p.x + (p.tx - p.x) * progress;
                        const currentY = p.y + (p.ty - p.y) * progress - Math.sin(progress * Math.PI) * (cellSize * 1.5);

                        if (p.life <= 0) {
                            playSound('explosion');
                            enemies.forEach(e => {
                                if (Math.sqrt((e.x - p.tx)**2 + (e.y - p.ty)**2) < cellSize * 1.4) {
                                    e.hp -= p.damage; createDamagePopup(e.x, e.y, Math.floor(p.damage), '#ff0055'); createParticles(e.x, e.y, 4, '#ff0055');
                                }
                            });
                            projectiles.splice(i, 1);
                        } else { p.curX = currentX; p.curY = currentY; }
                    } else { p.life--; if (p.life <= 0) projectiles.splice(i, 1); }
                }

                for (let i = particles.length - 1; i >= 0; i--) {
                    particles[i].x += particles[i].vx; particles[i].y += particles[i].vy; particles[i].life -= 0.04;
                    if (particles[i].life <= 0) particles.splice(i, 1);
                }
                for (let i = damagePopups.length - 1; i >= 0; i--) {
                    damagePopups[i].y -= 0.4; damagePopups[i].life -= 0.03;
                    if (damagePopups[i].life <= 0) damagePopups.splice(i, 1);
                }

                if (waveSpawningDone && enemies.length === 0 && wave > 0) {
                    const set = DIFFICULTY_SETTINGS[currentDifficulty];

                    // --- достижения по волнам ---
                    if (wave >= 1) rkcUnlock('first_wave');
                    if (wave >= 20) rkcUnlock('veteran');
                    if (currentDifficulty === 'INFINITE' && wave >= 30) rkcUnlock('infinite30');

                    if (wave >= set.maxWave) {
                        triggerGameOver(true);
                    } else if (autoWaveEnabled && !autoWaveScheduled) {
                        autoWaveScheduled = true;
                        setTimeout(() => {
                            autoWaveScheduled = false;
                            if (gameActive && enemies.length === 0) { wave++; spawnWave(); updateUI(); }
                        }, 1500);
                    }
                }
            }
            draw(); requestAnimationFrame(gameLoop);
        }