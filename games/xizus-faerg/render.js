
        function spawnBossShieldDrone(boss) {
            const drone = {
                x: boss.x + (Math.random() - 0.5) * 15, y: boss.y + (Math.random() - 0.5) * 15, targetNode: boss.targetNode,
                hp: 15 + wave * 5, reward: 2, speed: boss.speed * 1.5, size: cellSize * 0.22, type: 'drone', slowTimer: 0
            };
            drone.maxHp = drone.hp; enemies.push(drone);
        }

        function createParticles(x, y, count, color) {
            for (let i = 0; i < count; i++) {
                particles.push({ x, y, vx: (Math.random()-0.5)*4, vy: (Math.random()-0.5)*4, life: 1, color });
            }
        }

        function draw() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.save();
            if (screenShake > 0) ctx.translate((Math.random() - 0.5) * screenShake * 4, (Math.random() - 0.5) * screenShake * 4);

            ctx.strokeStyle = 'rgba(0, 242, 255, 0.015)'; ctx.lineWidth = 1;
            for(let i=0; i<=GRID_WIDTH; i++) { ctx.beginPath(); ctx.moveTo(i*cellSize, 0); ctx.lineTo(i*cellSize, GRID_HEIGHT*cellSize); ctx.stroke(); }
            for(let j=0; j<=GRID_HEIGHT; j++) { ctx.beginPath(); ctx.moveTo(0, j*cellSize); ctx.lineTo(GRID_WIDTH*cellSize, j*cellSize); ctx.stroke(); }

            ctx.strokeStyle = '#070718'; ctx.lineWidth = cellSize * 0.75; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            ctx.beginPath(); ctx.moveTo((path[0].x+0.5)*cellSize, (path[0].y+0.5)*cellSize);
            path.forEach(p => ctx.lineTo((p.x+0.5)*cellSize, (p.y+0.5)*cellSize)); ctx.stroke();
            ctx.strokeStyle = 'rgba(0, 242, 255, 0.06)'; ctx.lineWidth = cellSize * 0.12; ctx.stroke();

            let rRad = null; let rX = null; let rY = null;
            if (selectedTowerType && mouseGridX >= 0 && mouseGridY >= 0) {
                rRad = GAME_BALANCE.towers[selectedTowerType].range * cellSize; rX = (mouseGridX + 0.5) * cellSize; rY = (mouseGridY + 0.5) * cellSize;
            } else if (activeSelectedTower) {
                rRad = activeSelectedTower.range * cellSize; rX = activeSelectedTower.x; rY = activeSelectedTower.y;
            }
            if (rRad && rRad > 0) {
                ctx.save(); ctx.fillStyle = 'rgba(0, 242, 255, 0.03)'; ctx.strokeStyle = 'rgba(0, 242, 255, 0.2)'; ctx.lineWidth = 1;
                ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(rX, rY, rRad, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
            }

            towers.forEach(t => {
                if (t.type === 'boost') {
                    ctx.save(); ctx.fillStyle = 'rgba(255, 234, 0, 0.02)'; ctx.strokeStyle = 'rgba(255, 234, 0, 0.1)'; ctx.lineWidth = 1;
                    ctx.beginPath(); ctx.arc(t.x, t.y, t.range * cellSize, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
                }
            });

            towers.forEach(t => {
                if (activeSelectedTower === t) {
                    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(t.x, t.y, cellSize*0.42, 0, Math.PI*2); ctx.stroke();
                }
                ctx.fillStyle = '#0a0a1c'; ctx.strokeStyle = t.color; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.arc(t.x, t.y, cellSize*0.34, 0, Math.PI*2); ctx.fill(); ctx.stroke();

                ctx.fillStyle = t.color; ctx.save(); ctx.shadowBlur = 6; ctx.shadowColor = t.color;
                ctx.beginPath(); ctx.arc(t.x, t.y, cellSize*0.14, 0, Math.PI*2); ctx.fill(); ctx.restore();

                if (t.type === 'spawner') { ctx.fillStyle = '#fff'; ctx.fillRect(t.x-cellSize*0.07, t.y-cellSize*0.07, cellSize*0.14, cellSize*0.14); }
                else if (t.type === 'boost') {
                    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(t.x, t.y-cellSize*0.1); ctx.lineTo(t.x+cellSize*0.08, t.y+cellSize*0.06); ctx.lineTo(t.x-cellSize*0.08, t.y+cellSize*0.06); ctx.closePath(); ctx.fill();
                }
            });

            allies.forEach(a => {
                ctx.fillStyle = '#00bbff'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
                ctx.beginPath(); ctx.moveTo(a.x, a.y-a.size); ctx.lineTo(a.x+a.size, a.y); ctx.lineTo(a.x, a.y+a.size); ctx.lineTo(a.x-a.size, a.y); ctx.closePath(); ctx.fill(); ctx.stroke();

                const hpW = (a.hp/a.maxHp)*a.size*1.6;
                ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(a.x-a.size, a.y-a.size*1.4, a.size*2, 2.5);
                ctx.fillStyle = '#00ff66'; ctx.fillRect(a.x-a.size, a.y-a.size*1.4, hpW, 2.5);
            });

            enemies.forEach(e => {
                let bodyColor = '#ff2244';
                if (e.type === 'tank') bodyColor = '#242435';
                else if (e.type === 'car') bodyColor = '#eceef2';
                else if (e.type === 'healer') bodyColor = '#103f10';
                else if (e.type === 'runner') bodyColor = '#f97316';
                else if (e.type === 'jammer') bodyColor = '#7c3aed';
                else if (e.type === 'boss') bodyColor = '#3a0505';

                ctx.fillStyle = bodyColor; ctx.strokeStyle = e.type === 'boss' ? '#ff3300' : (e.type === 'healer' ? '#39ff14' : '#000');
                ctx.lineWidth = e.type === 'boss' ? 2 : 1;

                ctx.save();
                if (e.type === 'boss') { ctx.shadowBlur = 8; ctx.shadowColor = '#ff0000'; }
                else if (e.type === 'healer') { ctx.shadowBlur = 6; ctx.shadowColor = '#39ff14'; }

                ctx.fillRect(e.x-e.size/2, e.y-e.size/2, e.size, e.size); ctx.strokeRect(e.x-e.size/2, e.y-e.size/2, e.size, e.size);
                ctx.restore();

                if (e.slowTimer > 0) { ctx.fillStyle = 'rgba(0, 229, 255, 0.3)'; ctx.fillRect(e.x-e.size/2, e.y-e.size/2, e.size, e.size); }
                if (e.poisonTimer > 0) { ctx.strokeStyle='#84cc16'; ctx.lineWidth=2; ctx.strokeRect(e.x-e.size/2-2,e.y-e.size/2-2,e.size+4,e.size+4); }

                const hpW = (e.hp/e.maxHp)*e.size;
                ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(e.x-e.size/2, e.y-e.size*0.8, e.size, 3);
                ctx.fillStyle = e.type === 'healer' ? '#39ff14' : '#ff2244'; ctx.fillRect(e.x-e.size/2, e.y-e.size*0.8, hpW, 3);
            });

            projectiles.forEach(p => {
                if (p.type === 'flame') {
                    ctx.save(); let grad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.r);
                    grad.addColorStop(0, `rgba(255, 75, 0, ${p.life/15})`); grad.addColorStop(1, 'rgba(255,140,0,0)');
                    ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2); ctx.fill(); ctx.restore();
                } else if (p.type === 'bolt') {
                    ctx.save(); ctx.strokeStyle = p.color; ctx.lineWidth = 1.8; ctx.shadowBlur = 5; ctx.shadowColor = p.color;
                    ctx.beginPath(); ctx.moveTo(p.x, p.y);
                    ctx.lineTo((p.x + p.tx)/2 + (Math.random()-0.5)*12, (p.y + p.ty)/2 + (Math.random()-0.5)*12); ctx.lineTo(p.tx, p.ty); ctx.stroke(); ctx.restore();
                } else if (p.type === 'beam') {
                    ctx.save(); ctx.strokeStyle = p.color; ctx.lineWidth = 2.5; ctx.shadowBlur = 6; ctx.shadowColor = p.color;
                    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.tx, p.ty); ctx.stroke(); ctx.restore();
                } else if (p.type === 'ball') {
                    ctx.save(); ctx.fillStyle = p.color; ctx.shadowBlur = 8; ctx.shadowColor = p.color;
                    ctx.beginPath(); ctx.arc(p.curX || p.x, p.curY || p.y, 5, 0, Math.PI*2); ctx.fill(); ctx.restore();
                } else if (p.type === 'rail') {
                    ctx.save();
                    ctx.strokeStyle = p.color;
                    ctx.lineWidth = 3 * (p.life / 6);
                    ctx.globalAlpha = p.life / 6;
                    ctx.shadowBlur = 10; ctx.shadowColor = p.color;
                    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.tx, p.ty); ctx.stroke();
                    ctx.restore();
                } else {
                    ctx.fillStyle = p.color; ctx.save(); ctx.shadowBlur = 4; ctx.shadowColor = p.color;
                    ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI*2); ctx.fill(); ctx.restore();
                }
            });

            particles.forEach(p => { ctx.save(); ctx.globalAlpha = p.life; ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, 2.5, 2.5); ctx.restore(); });
            damagePopups.forEach(dp => { ctx.save(); ctx.fillStyle = dp.color; ctx.globalAlpha = dp.life; ctx.font = 'bold 9px monospace'; ctx.fillText(dp.text, dp.x, dp.y); ctx.restore(); });

            ctx.restore();
        }

        window.onload = init;
    