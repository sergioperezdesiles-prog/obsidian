import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import Arena from './components/Arena';
import Leaderboard from './components/Leaderboard';
import StatusPanel from './components/StatusPanel';
import InventoryPanel from './components/InventoryPanel';
import LogsPanel from './components/LogsPanel';
import SettingsPanel from './components/SettingsPanel';
import { GamePhase, SidebarTab, Player, Assassin, PowerUp, LogEntry, HighScore, GameSettings, ItemType, AssassinType } from './types';
import { horrorAudio } from './utils/audio';
import { BadgeHelp, CirclePlay, Trophy, Award, RefreshCw, Skull, Sparkle, Shield, Zap } from 'lucide-react';

export default function App() {
  // 1. VIEW OR TAB CONTROLLER STATES
  const [phase, setPhase] = useState<GamePhase>('MENU');
  const [activeTab, setActiveTab] = useState<SidebarTab>('STATUS');
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);
  const [showLeaderboard, setShowLeaderboard] = useState<boolean>(false);
  const [subjectName, setSubjectName] = useState<string>('SUJETO_87');

  // 2. STATIONS CONFIGS & PREFERENCES
  const [settings, setSettings] = useState<GameSettings>({
    sensitivity: 3,
    soundEnabled: true,
    playerColor: '#ffffff',
    controlType: 'BOTH',
  });

  // 3. CORE PLAYABLE SYSTEM DATA VALUES
  const [player, setPlayer] = useState<Player>({
    x: 50,
    y: 50,
    speed: 1.0,
    health: 5,
    maxHealth: 5,
    invulnerable: false,
    invulnerableTime: 0,
    shield: false,
    color: '#ffffff',
  });

  const [assassins, setAssassins] = useState<Assassin[]>([]);
  const [powerups, setPowerups] = useState<PowerUp[]>([]);
  const [inventory, setInventory] = useState<Record<ItemType, number>>({
    ADRENALINE: 1,
    SHIELD: 0,
    EMP: 1,
  });

  // Highscores list
  const [highscores, setHighscores] = useState<HighScore[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  // Track game time
  const [secondsSurvived, setSecondsSurvived] = useState<number>(0);

  // 4. TICK PHYSICS REFERENCES (FOR REAL-TIME HIGH-SPEED CALCS)
  const playerRef = useRef<Player>({
    x: 50,
    y: 50,
    speed: 1.0,
    health: 5,
    maxHealth: 5,
    invulnerable: false,
    invulnerableTime: 0,
    shield: false,
    color: '#ffffff',
  });

  const assassinsRef = useRef<Assassin[]>([]);
  const powerupsRef = useRef<PowerUp[]>([]);
  const keysPressed = useRef<Record<string, boolean>>({});
  const lastTimeRef = useRef<number>(0);
  const animationFrameId = useRef<number | null>(null);
  
  // Dynamic coordinates
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const mousePosRef = useRef<{ x: number; y: number }>({ x: 50, y: 50 });
  const mouseActiveRef = useRef<boolean>(false);

  // Spawning clocks
  const threatClockRef = useRef<number>(0);
  const itemClockRef = useRef<number>(0);
  const lastSecondRef = useRef<number>(0);

  // Passive buffs timers
  const adrenalineTimerRef = useRef<number>(0);
  const empTimerRef = useRef<number>(0);
  const secondsSurvivedRef = useRef<number>(0);

  // Sync state reference colors
  useEffect(() => {
    playerRef.current.color = settings.playerColor;
  }, [settings.playerColor]);

  // Load Highscores and Logs from localStorage on mounting
  useEffect(() => {
    // Lead scores
    const savedScores = localStorage.getItem('obsidian_dread_highscores');
    if (savedScores) {
      try {
        setHighscores(JSON.parse(savedScores));
      } catch (e) {
        console.error(e);
      }
    } else {
      // Setup mock highscores so the dashboard has high visual density!
      const defaults: HighScore[] = [
        { id: '1', timestamp: '29/05/2026', secondsSurvived: 84, timeSurvivedString: '01:24', assassinsCount: 4, playerName: 'AGENTE_ANESTESIA' },
        { id: '2', timestamp: '22/03/2026', secondsSurvived: 62, timeSurvivedString: '01:02', assassinsCount: 3, playerName: 'SUJETO_09' },
        { id: '3', timestamp: '14/01/2026', secondsSurvived: 45, timeSurvivedString: '00:45', assassinsCount: 2, playerName: 'CADETE_X' },
      ];
      localStorage.setItem('obsidian_dread_highscores', JSON.stringify(defaults));
      setHighscores(defaults);
    }

    // Set initial logs
    const initialLogs: LogEntry[] = [
      {
        id: 'init-1',
        time: '00:00:00',
        text: 'NÚCLEO OPERATIVO INICIALIZADO EN SECTOR_07.',
        type: 'SYSTEM',
      },
      {
        id: 'init-2',
        time: '00:00:01',
        text: 'SISTEMAS BIOMÉTRICOS INTEGRADOS. ESPERANDO SUJETO.',
        type: 'INFO',
      },
    ];
    setLogs(initialLogs);

    // Sync sound settings with synthesizer
    horrorAudio.setMute(!settings.soundEnabled);

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
      horrorAudio.cleanup();
    };
  }, []);

  // Update sound state globally
  const handleToggleSound = () => {
    setSettings((prev) => {
      const nextEnabled = !prev.soundEnabled;
      horrorAudio.setMute(!nextEnabled);
      return { ...prev, soundEnabled: nextEnabled };
    });
  };

  // Keyboard input event tracking
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = true;
      
      // Prevent browser default tab scrolling during game for comfort
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key)) {
        e.preventDefault();
      }

      // Hotkeys for supplies activation
      if (phase === 'PLAYING') {
        if (e.key === '1') {
          useInventoryItem('ADRENALINE');
        } else if (e.key === '2') {
          useInventoryItem('SHIELD');
        } else if (e.key === '3') {
          useInventoryItem('EMP');
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [phase, inventory, player.shield]);

  // Use supply item helper
  const useInventoryItem = (type: ItemType) => {
    setInventory((prev) => {
      if (prev[type] <= 0) return prev;
      
      // Shield block logic
      if (type === 'SHIELD' && playerRef.current.shield) {
        logEvent('FALLO: MÓDULO DE ESCUDO YA SE ENCUENTRA INTEGRADO EN TU CHASIS ESTÁTICO.', 'WARNING');
        return prev;
      }

      // Activate active state mechanics
      if (type === 'ADRENALINE') {
        adrenalineTimerRef.current = 6.0; // seconds
        playerRef.current.speed = 1.5; // multiplier
        horrorAudio.playPickup();
        logEvent('INYECCIÓN DE ADRENALINA SOBREALIMENTADA. VELOCIDAD: +50% POR 6 SECS.', 'SYSTEM');
      } else if (type === 'SHIELD') {
        playerRef.current.shield = true;
        horrorAudio.playClick();
        logEvent('CÁPSULA DE ESCUDO ACTIVADA. DISPUESTO PARA ABSORBER EL PRÓXIMO GOLPE DIRECTO.', 'SYSTEM');
      } else if (type === 'EMP') {
        empTimerRef.current = 4.0; // seconds
        horrorAudio.playEmpUse();
        logEvent('PULSO ELECTROMAGNÉTICO EMITIDO. TODOS LOS ASESINOS HAN SIDO INCAPACITADOS POR 4 SECS.', 'ALERT');
      }

      return {
        ...prev,
        [type]: prev[type] - 1,
      };
    });
  };

  // Push record to logs panel
  const logEvent = (text: string, type: LogEntry['type'] = 'INFO') => {
    const timestampStr = formatTime(secondsSurvived);
    const newLog: LogEntry = {
      id: `log-${Date.now()}-${Math.random()}`,
      time: timestampStr,
      text,
      type,
    };
    setLogs((prev) => [...prev, newLog]);
  };

  // Helper formattings
  const formatTime = (totalSeconds: number): string => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 5. INITIATE CORE GAMEPLAY IN SECTOR 7
  const startNewGame = () => {
    horrorAudio.init();
    horrorAudio.playWarningAlert();

    // Reset loop trackers
    playerRef.current = {
      x: 50,
      y: 50,
      scale: 1,
      speed: 1.0,
      health: 5,
      maxHealth: 5,
      invulnerable: false,
      invulnerableTime: 0,
      shield: false,
      color: settings.playerColor,
    } as any;

    // Reset timers
    threatClockRef.current = 0;
    itemClockRef.current = 3; // First drop is fast!
    lastSecondRef.current = 0;
    adrenalineTimerRef.current = 0;
    empTimerRef.current = 0;
    secondsSurvivedRef.current = 0;

    // First standard assassin
    const firstAss: Assassin = {
      id: 'assassin-1',
      x: 10,
      y: 10,
      speed: 13, // Units per second %
      type: 'STANDARD',
      phase: 0,
      angle: 0,
      color: '#ff0000',
    };

    assassinsRef.current = [firstAss];
    powerupsRef.current = [];
    mouseActiveRef.current = false;

    // States
    setPlayer({ ...playerRef.current });
    setAssassins([...assassinsRef.current]);
    setPowerups([]);
    setInventory({
      ADRENALINE: 1,
      SHIELD: 0,
      EMP: 1,
    });
    setSecondsSurvived(0);

    const matchLogs: LogEntry[] = [
      {
        id: `start-1`,
        time: '00:00',
        text: `--- SECTOR 7 DESBLOQUEADO PARA ${subjectName.toUpperCase()} ---`,
        type: 'SYSTEM',
      },
      {
        id: `start-2`,
        time: '00:00',
        text: '¡FASE DE EMBARCACIÓN EXPULSADA! UN ASESINO SE ADENTRA EN EL PERÍMETRO.',
        type: 'ALERT',
      },
    ];
    setLogs(matchLogs);

    // Audio droning restart
    horrorAudio.updateHealthContext(1.0);
    horrorAudio.setDroneIntensity(0);

    lastTimeRef.current = performance.now();
    setPhase('PLAYING');
    setActiveTab('STATUS');

    // Run raf loop
    if (animationFrameId.current) {
       cancelAnimationFrame(animationFrameId.current);
    }
    animationFrameId.current = requestAnimationFrame(gameLoop);
  };

  // 6. MAIN HIGH FREQUENCY TICK GAME LOOP (REF FRAME PACED PHYSICS)
  const gameLoop = (timestamp: number) => {
    if (lastTimeRef.current === 0) {
      lastTimeRef.current = timestamp;
    }

    let delta = (timestamp - lastTimeRef.current) / 1000;
    lastTimeRef.current = timestamp;

    // Sanitize frame pauses
    if (delta > 0.1) delta = 0.1;

    // Update time survived metrics
    secondsSurvivedRef.current += delta;
    const currentFullSec = Math.floor(secondsSurvivedRef.current);
    if (currentFullSec !== lastSecondRef.current) {
      lastSecondRef.current = currentFullSec;
      setSecondsSurvived(currentFullSec);
      horrorAudio.setDroneIntensity(currentFullSec);
      
      // Spooky ticking logs
      if (currentFullSec % 15 === 0) {
        logEvent('CONEXIÓN BIOMÉTRICA RESISTIENDO BAJO ALTA PRESIÓN.', 'INFO');
      }
    }

    // 1. UPDATE BUFF TIMERS
    // Adrenaline
    if (adrenalineTimerRef.current > 0) {
      adrenalineTimerRef.current -= delta;
      if (adrenalineTimerRef.current <= 0) {
        playerRef.current.speed = 1.0;
        logEvent('REGULACIÓN SANGUÍNEA FINALIZADA. ADRENALINA AGOTADA.', 'INFO');
      }
    }
    // EMP Slow duration timer
    if (empTimerRef.current > 0) {
      empTimerRef.current -= delta;
      if (empTimerRef.current <= 0) {
        logEvent('SEÑAL ELECTROMAGNÉTICA FINALIZADA. AMENAZAS RECONECTADAS.', 'WARNING');
      }
    }

    // Player invulnerability recovery ticks
    if (playerRef.current.invulnerable) {
      playerRef.current.invulnerableTime -= delta;
      if (playerRef.current.invulnerableTime <= 0) {
        playerRef.current.invulnerable = false;
      }
    }

    // 2. PLAYER MOVEMENT MECHANICS
    let dx = 0;
    let dy = 0;

    // Check keyboards keys
    if (keysPressed.current['w'] || keysPressed.current['arrowup']) dy -= 1;
    if (keysPressed.current['s'] || keysPressed.current['arrowdown']) dy += 1;
    if (keysPressed.current['a'] || keysPressed.current['arrowleft']) dx -= 1;
    if (keysPressed.current['d'] || keysPressed.current['arrowright']) dx += 1;

    // Normalize diagonal keyboard vectors
    if (dx !== 0 && dy !== 0) {
      const length = Math.hypot(dx, dy);
      dx /= length;
      dy /= length;
    }

    const baseMoveSpeed = 24; // Units per second
    const speedCoeff = baseMoveSpeed * playerRef.current.speed;

    const keyboardActive = dx !== 0 || dy !== 0;

    if (keyboardActive && (settings.controlType === 'KEYBOARD' || settings.controlType === 'BOTH')) {
      playerRef.current.x += dx * speedCoeff * delta;
      playerRef.current.y += dy * speedCoeff * delta;
    } else if (mouseActiveRef.current && (settings.controlType === 'MOUSE' || settings.controlType === 'BOTH')) {
      // Mouse pursuit vector calcs
      const mx = mousePosRef.current.x;
      const my = mousePosRef.current.y;
      const px = playerRef.current.x;
      const py = playerRef.current.y;

      const vectorX = mx - px;
      const vectorY = my - py;
      const distToMouse = Math.hypot(vectorX, vectorY);

      if (distToMouse > 0.6) {
        // Apply sensitivity coefficient: sliders scale 1 to 5 maps sensitivity multipliers
        const sensScale = 0.8 + (settings.sensitivity - 3) * 0.15;
        const step = speedCoeff * sensScale * delta;

        if (step >= distToMouse) {
          playerRef.current.x = mx;
          playerRef.current.y = my;
        } else {
          playerRef.current.x += (vectorX / distToMouse) * step;
          playerRef.current.y += (vectorY / distToMouse) * step;
        }
      }
    }

    // Keep subject inside grid square borders
    playerRef.current.x = Math.max(1.8, Math.min(playerRef.current.x, 98.2));
    playerRef.current.y = Math.max(1.8, Math.min(playerRef.current.y, 98.2));

    // 3. SPAWNING DEPREDATORS OVER TIME
    threatClockRef.current += delta;
    const spawnThresholdSecs = 15; // spawn killer every 15 seconds! High survival stakes!
    if (threatClockRef.current >= spawnThresholdSecs) {
      threatClockRef.current = 0;
      spawnAssassin();
    }

    // 4. POWER-UP CONTAINER DROPS
    itemClockRef.current += delta;
    const itemDropThreshold = 12.5; // drop container every 12.5 seconds
    if (itemClockRef.current >= itemDropThreshold) {
      itemClockRef.current = 0;
      dropPowerUp();
    }

    // 5. UPDATE EACH ASSASSIN POSITION & TRAJECTORY
    const empActive = empTimerRef.current > 0;
    const activeKillers = assassinsRef.current;
    const px = playerRef.current.x;
    const py = playerRef.current.y;

    for (let i = 0; i < activeKillers.length; i++) {
      const killer = activeKillers[i];
      
      // Target direction vector
      const targetVecX = px - killer.x;
      const targetVecY = py - killer.y;
      const distToPlayer = Math.hypot(targetVecX, targetVecY);

      // Trajectory angle calculation (pointing to player)
      killer.angle = Math.atan2(targetVecY, targetVecX) * (180 / Math.PI) + 90;

      // Adjust speed dynamically based on type and time survived
      let currentBaseSpeed = killer.type === 'STALKER' ? 14 : 11.5;
      if (killer.type === 'PHANTOM') currentBaseSpeed = 9.8;

      // progressive speed increment: +0.03% every second survived
      let targetSpeed = currentBaseSpeed + currentFullSec * 0.035;

      // Slow down if EMP active
      if (empActive) {
        targetSpeed = 2.4; // super slow slug speed
      }

      // Specialized behaviors
      if (killer.type === 'PHANTOM') {
        killer.phase += delta * 1.8; // cycle phantom phase for fade animations in/out
      } else if (killer.type === 'STALKER' && !empActive) {
        // Stalker moves in dashes
        // Phase tracks state: 0 to 3.0 is standard stalk; 3.0 to 4.2 is lock-on charge pause; 4.2 to 5.2 is hyper surge dash!
        killer.phase += delta;
        if (killer.phase > 5.2) {
          killer.phase = 0; // reset
        }

        if (killer.phase >= 3.0 && killer.phase < 4.2) {
          // Locked in focus. Stop and prepare, warning flare
          targetSpeed = 0;
        } else if (killer.phase >= 4.2 && killer.phase <= 5.2) {
          // Surge dash! Move at double speed towards locked position
          targetSpeed = currentBaseSpeed * 2.3;
        }
      }

      // Move threat step
      if (distToPlayer > 0.1) {
        killer.x += (targetVecX / distToPlayer) * targetSpeed * delta;
        killer.y += (targetVecY / distToPlayer) * targetSpeed * delta;
      }

      // Standard separation force (Push assassins apart so they don't overlay into a single blob)
      for (let j = 0; j < activeKillers.length; j++) {
        if (i === j) continue;
        const other = activeKillers[j];
        const pushX = other.x - killer.x;
        const pushY = other.y - killer.y;
        const pushDist = Math.hypot(pushX, pushY);

        if (pushDist > 0 && pushDist < 4.2) {
          const pushForce = 3.6 * (1 - pushDist / 4.2) * delta;
          killer.x -= (pushX / pushDist) * pushForce;
          killer.y -= (pushY / pushDist) * pushForce;
        }
      }

      // Constrain killers inside arena just in case
      killer.x = Math.max(1, Math.min(killer.x, 99));
      killer.y = Math.max(1, Math.min(killer.y, 99));

      // 6. DETECT ENEMY COLLISION WITH CORE
      // Collision distance: < 2.5 % map size threshold
      if (distToPlayer < 2.6 && !playerRef.current.invulnerable) {
        handlePlayerDamage();
      }
    }

    // 7. DETECT POWERUPS / CONTAINERS GATHERED BY PLAYER
    const remainingPowerups: PowerUp[] = [];
    const pps = powerupsRef.current;

    for (let idx = 0; idx < pps.length; idx++) {
      const pup = pps[idx];
      const pX = playerRef.current.x;
      const pY = playerRef.current.y;
      const distToItem = Math.hypot(pup.x - pX, pup.y - pY);

      if (distToItem < 3.2) {
        // Collect!
        setInventory((prev) => ({
          ...prev,
          [pup.type]: (prev[pup.type] || 0) + 1,
        }));
        horrorAudio.playPickup();
        
        let typeText = 'ADRENALINA';
        if (pup.type === 'SHIELD') typeText = 'MEDIDOR ESCUDO';
        if (pup.type === 'EMP') typeText = 'CÁPSULA EMP';

        logEvent(`SUMINISTRO INTEGRADO: [${typeText}]. VERIFIQUE INVENTARIO DIRECTAMENTE.`, 'SYSTEM');
      } else {
        remainingPowerups.push(pup);
      }
    }
    powerupsRef.current = remainingPowerups;

    // React state synchronizations (Batch updates to avoid bottlenecking react triggers)
    setPlayer({ ...playerRef.current });
    setAssassins([...activeKillers]);
    setPowerups([...remainingPowerups]);

    // Check player health
    if (playerRef.current.health <= 0) {
      handleGameOver();
      return; // end frame request loops!
    }

    // Keep chasing anim frame
    animationFrameId.current = requestAnimationFrame(gameLoop);
  };

  // 7. DAMAGE LOGIC (SHIELDS METRIC SYSTEM AND DAMAGE CONTROLLER)
  const handlePlayerDamage = () => {
    if (playerRef.current.shield) {
      // Shield absorbs damage
      playerRef.current.shield = false;
      playerRef.current.invulnerable = true;
      playerRef.current.invulnerableTime = 1.2; // seconds
      horrorAudio.playShieldBreak();
      logEvent('--- COLAPSO DE BARRERA DEFENSIVA --- IMPACTO ANULADO DE MANERA COMPLETADA.', 'WARNING');
    } else {
      // Direct health hit
      playerRef.current.health -= 1;
      playerRef.current.invulnerable = true;
      playerRef.current.invulnerableTime = 1.8; // invulnerable blinking

      // Update sound health speeds context
      const ratio = playerRef.current.health / playerRef.current.maxHealth;
      horrorAudio.updateHealthContext(ratio);

      if (playerRef.current.health > 0) {
        horrorAudio.playDamage();
        logEvent(`HERIDA GRAVE // BIOMÉTRICA DAÑADA SÚBITAMENTE. VITALIDAD INTEGRADA: ${playerRef.current.health}/${playerRef.current.maxHealth}`, 'ALERT');
      }
    }
  };

  // 8. ADD ASSASSIN WITH VELOCITY AND VARIED ROLES
  const spawnAssassin = () => {
    // Generate placement along one of the random edges of the grid map to avoid instadeaths on spawning!
    const edge = Math.floor(Math.random() * 4);
    let x = 10;
    let y = 10;

    if (edge === 0) {
      // top edge
      x = Math.random() * 80 + 10;
      y = 2;
    } else if (edge === 1) {
      // right edge
      x = 98;
      y = Math.random() * 80 + 10;
    } else if (edge === 2) {
      // bottom edge
      x = Math.random() * 80 + 10;
      y = 98;
    } else {
      // left edge
      x = 2;
      y = Math.random() * 80 + 10;
    }

    // Alternate roles relative to the total assassins on screen to scale up depth
    let type: AssassinType = 'STANDARD';
    const assCount = assassinsRef.current.length;

    if (assCount === 2) {
      type = 'STALKER'; // Dash lunge threat
    } else if (assCount === 3) {
      type = 'PHANTOM'; // Invisible threat
    } else if (assCount > 3) {
      const rand = Math.random();
      type = rand > 0.65 ? 'PHANTOM' : rand > 0.35 ? 'STALKER' : 'STANDARD';
    }

    const typeLabels = {
      STANDARD: 'UNIDAD_ALFA',
      STALKER: 'ACECHADOR_RÁPIDO',
      PHANTOM: 'ESPECTRO_CERO',
    };

    const newAssassin: Assassin = {
      id: `ass-${Date.now()}-${assCount + 1}`,
      x,
      y,
      speed: type === 'STALKER' ? 14 : type === 'PHANTOM' ? 10.5 : 12,
      type,
      phase: 0,
      angle: 0,
      color: '#ffa092',
    };

    assassinsRef.current.push(newAssassin);
    setAssassins([...assassinsRef.current]);

    horrorAudio.playWarningAlert();
    logEvent(`¡SEÑAL DE AMENAZA IDENTIFICADA! ${typeLabels[type]} SE HA ADENTRADO EN EL SECTOR.`, 'ALERT');
  };

  // Drop supply object randomized in the map grid
  const dropPowerUp = () => {
    const rx = Math.random() * 75 + 12.5;
    const ry = Math.random() * 75 + 12.5;

    // Weight probabilities: Adrenaline 45%, EMP 30%, SHIELD 25%
    const rand = Math.random();
    let type: ItemType = 'ADRENALINE';
    if (rand > 0.75) {
      type = 'SHIELD';
    } else if (rand > 0.45) {
      type = 'EMP';
    }

    const labels = {
      ADRENALINE: 'INYECTOR ADRENALINA',
      SHIELD: 'MÓDULO DE ESCUDO',
      EMP: 'CÁPSULA PULSO EMP',
    };

    const newPup: PowerUp = {
      id: `pup-${Date.now()}`,
      x: rx,
      y: ry,
      type,
      pulseScale: 1.0,
    };

    powerupsRef.current.push(newPup);
    setPowerups([...powerupsRef.current]);

    logEvent(`SEÑAL RADAR: SUMINISTRO [${labels[type]}] LOCALIZADO EN CUADRANTE.`, 'INFO');
  };

  // 9. HANDLE END OF RUNTIME DEATH OVERLAYS
  const handleGameOver = () => {
    if (animationFrameId.current) {
      cancelAnimationFrame(animationFrameId.current);
    }
    horrorAudio.playDeath();
    setPhase('GAMEOVER');

    // Archive casualties scores inside browser
    const finalSeconds = Math.floor(secondsSurvivedRef.current);
    const finalTimeString = formatTime(finalSeconds);
    const killersCount = assassinsRef.current.length;

    const newRecord: HighScore = {
      id: `score-${Date.now()}`,
      timestamp: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }),
      secondsSurvived: finalSeconds,
      timeSurvivedString: finalTimeString,
      assassinsCount: killersCount,
      playerName: subjectName || 'SUJETO_ANÓNIMO',
    };

    const currentScores = [...highscores, newRecord];
    // Sort descending by seconds
    currentScores.sort((a, b) => b.secondsSurvived - a.secondsSurvived);
    
    // Persist scores in localStorage
    localStorage.setItem('obsidian_dread_highscores', JSON.stringify(currentScores));
    setHighscores(currentScores);
  };

  // Reset custom leaderboards securely
  const resetLeaderboard = () => {
    localStorage.removeItem('obsidian_dread_highscores');
    setHighscores([]);
    logEvent('BASE DE DATOS DE EXPEDIENTES PURGADA COMPLETAMENTE.', 'WARNING');
  };

  // Handle tracking target coordinates
  const handleArenaMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!arenaRef.current) return;
    const rect = arenaRef.current.getBoundingClientRect();
    const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
    const yPercent = ((e.clientY - rect.top) / rect.height) * 100;
    
    mousePosRef.current = {
      x: Math.max(1, Math.min(xPercent, 99)),
      y: Math.max(1, Math.min(yPercent, 99)),
    };
    mouseActiveRef.current = true;
  };

  // Exit trigger alert panel
  const handleExitGameAction = () => {
    if (confirm('¿Abandonar sector hostil y abortar intento en curso?')) {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
        animationFrameId.current = null;
      }
      horrorAudio.playDeath();
      setPhase('MENU');
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-background selection:bg-primary selection:text-black overflow-hidden font-sans relative">
      
      {/* Absolute ambient atmosphere smoke photo backdrop */}
      <div className="fixed inset-0 z-0">
        <div
          className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1509248961158-e54f6934749c?q=80&w=2000')] bg-cover bg-center mix-blend-overlay opacity-35 grayscale pointer-events-none"
          style={{ imageRendering: 'pixelated' }}
        />
        <div className="vignette absolute inset-0 z-10" />
        <div className="scanline absolute inset-0 z-20 opacity-15" />
      </div>

      {/* TOP HEADER MENU BAR */}
      <Header
        onOpenSettings={() => setActiveTab('SYSTEM')}
        onOpenHelp={() => setShowHelpModal(true)}
        soundEnabled={settings.soundEnabled}
        onToggleSound={handleToggleSound}
      />

      {/* SIDE BAR LAYOUT FOR SECTOR 7 */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onReboot={() => {
          if (phase === 'PLAYING') {
            if (confirm('SISTEMA SE REINICIARÁ. Guardando simulador actual.')) {
              startNewGame();
            }
          } else {
            startNewGame();
          }
        }}
        playerHealthPercent={phase === 'PLAYING' ? player.health / player.maxHealth : 1}
      />

      {/* MAIN SCREEN ROUTING VIEW CONTEXTS */}
      <main className="relative z-30 min-h-screen flex flex-col items-center justify-center p-4 pt-20 pb-20 md:pl-72 pr-4">
        
        {/* 1. STATE MENU: START INTRO COMPONENT */}
        {phase === 'MENU' && (
          <div className="arena-frame w-[min(80vh,80vw)] h-[min(80vh,80vw)] flex flex-col items-center justify-center relative overflow-hidden bg-black/50 backdrop-blur-md border border-outline-variant/35 shadow-[0_0_80px_rgba(0,0,0,1)]">
            
            {/* Title banner */}
            <div className="text-center mb-8 px-6">
              <h1 className="font-display-horror text-4xl md:text-6xl text-primary uppercase tracking-tighter mb-2 flicker-effect select-none text-glow leading-none">
                OBSIDIAN DREAD
              </h1>
              <div className="h-[2px] w-40 bg-primary mx-auto mb-4 shadow-[0_0_12px_rgba(255,180,168,0.8)]" />
              <p className="font-label-caps text-[10px] text-on-surface-variant tracking-[0.25em] uppercase select-none font-bold">
                ESTADO: ENTORNO_HOSTIL_DETECTADO
              </p>
            </div>

            {/* Input designation name */}
            <div className="w-full max-w-xs px-6 mb-6 font-status-code">
              <label className="block text-[10px] text-outline font-label-caps tracking-widest uppercase mb-2">
                DESIGNACIÓN DEL SUJETO:
              </label>
              <div className="flex border border-outline-variant/80 bg-black/60 relative p-1">
                <input
                  type="text"
                  maxLength={15}
                  value={subjectName}
                  onChange={(e) => {
                    const clean = e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '');
                    setSubjectName(clean);
                  }}
                  placeholder="SUJETO_87"
                  className="w-full bg-transparent text-primary text-xs font-mono py-1 px-2 border-0 outline-none focus:outline-none focus:ring-0 uppercase placeholder-outline-variant/50"
                />
                <span className="w-2.5 h-4 bg-primary animate-pulse self-center mr-1" />
              </div>
            </div>

            {/* Interaction buttons */}
            <div className="flex flex-col gap-3.5 w-full max-w-xs px-6">
              <button
                onClick={() => {
                  horrorAudio.init();
                  startNewGame();
                }}
                className="group relative flex items-center justify-between border border-primary px-6 py-4 bg-black hover:bg-primary transition-all duration-300 transform active:scale-95 cursor-pointer"
              >
                <span className="font-label-caps text-xs tracking-wider text-primary group-hover:text-black transition-colors font-bold uppercase flex items-center gap-1.5">
                  <CirclePlay className="w-4 h-4" /> Entrar al vacío
                </span>
                <span className="text-primary group-hover:text-black font-semibold tracking-wider text-lg">➔</span>
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 shadow-[inset_0_0_12px_rgba(255,255,255,0.45)] pointer-events-none" />
              </button>

              <button
                onClick={() => {
                  horrorAudio.init();
                  horrorAudio.playClick();
                  setShowLeaderboard(true);
                }}
                className="group flex items-center justify-between border border-outline-variant px-6 py-4 bg-black/50 hover:bg-surface-container-high transition-all duration-300 transform active:scale-95 cursor-pointer text-xs"
              >
                <span className="font-label-caps tracking-wider text-on-surface-variant group-hover:text-on-surface transition-colors font-bold uppercase flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-outline" /> Historial de víctimas
                </span>
                <Skull className="w-4 h-4 text-outline-variant group-hover:text-[#ffb4a8]" />
              </button>
            </div>

            {/* Quote advice placard */}
            <div className="absolute bottom-6 left-4 right-4 text-center">
              <div className="bg-primary/5 border-l-2 border-primary/60 p-3 max-w-xs mx-auto">
                <p className="font-status-code text-[11px] text-on-surface-variant/80 italic leading-snug">
                  "Sobrevive el mayor tiempo posible. Los asesinos no dejarán de aparecer."
                </p>
              </div>
            </div>

            {/* Mini systems tags */}
            <div className="absolute top-3 left-3 font-status-code text-[8px] text-outline-variant tracking-wider uppercase select-none">
              LATENCY: 14MS // SECTOR_07
            </div>
            <div className="absolute top-3 right-3 font-status-code text-[8px] text-outline-variant tracking-wider uppercase select-none">
              V0.8.4_STABLE
            </div>
          </div>
        )}

        {/* 2. STATE GAMEPLAY: ARENA CONTROLLERS */}
        {phase === 'PLAYING' && (
          <div className="w-full flex flex-col lg:flex-row gap-6 items-stretch justify-center">
            
            {/* Arena box is dominant */}
            <div className="flex-grow flex items-center justify-center">
              <Arena
                player={player}
                assassins={assassins}
                powerups={powerups}
                timeSurvivedString={formatTime(secondsSurvived)}
                logs={logs}
                inventory={inventory}
                onUseItem={useInventoryItem}
                arenaRef={arenaRef}
                onMouseMove={handleArenaMouseMove}
              />
            </div>

            {/* Siderails displaying descriptive dashboard states directly next to game block on desktop */}
            <div className="w-full lg:w-72 flex-shrink-0 flex flex-col gap-4 self-stretch justify-start">
              
              {/* Dynamic sidebar tabs selection in sync with the visual Aside rail anchors */}
              {activeTab === 'STATUS' && (
                <StatusPanel
                  player={player}
                  timeSurvivedString={formatTime(secondsSurvived)}
                  assassinsCount={assassins.length}
                />
              )}

              {activeTab === 'INVENTORY' && (
                <InventoryPanel
                  inventory={inventory}
                  activeShield={player.shield}
                  onUseItem={useInventoryItem}
                />
              )}

              {activeTab === 'LOGS' && <LogsPanel logs={logs} />}

              {activeTab === 'SYSTEM' && (
                <SettingsPanel
                  settings={settings}
                  onUpdateSettings={(updated) => setSettings((prev) => ({ ...prev, ...updated }))}
                  onResetHighscores={resetLeaderboard}
                />
              )}

              {/* Back to main controls for mobile viewports */}
              <button
                onClick={handleExitGameAction}
                className="w-full md:hidden border border-red-500/60 bg-red-950/20 text-red-400 font-label-caps text-xs py-3 hover:bg-error hover:text-black cursor-pointer uppercase select-none tracking-wider text-center font-bold"
              >
                Abortar Misión actual
              </button>
            </div>
          </div>
        )}

        {/* 3. STATE GAMEOVER PANEL */}
        {phase === 'GAMEOVER' && (
          <div className="arena-frame w-[min(80vh,80vw)] h-[min(80vh,80vw)] flex flex-col items-center justify-center relative overflow-hidden bg-black/60 border border-outline-variant border-red-950 shadow-[0_0_80px_rgba(147,0,0,0.5)]">
            
            {/* Dark scary hallway background image placeholder */}
            <div className="absolute inset-0 z-0 opacity-25 grayscale hover:grayscale-0 transition-all duration-700 select-none">
              <img
                src="https://images.unsplash.com/photo-1510411273645-a40055a10238?q=80&w=1200"
                alt="Corredor desolado"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="relative z-10 flex flex-col items-center text-center px-6">
              <div className="mb-2 font-label-caps text-[10px] text-primary tracking-[0.25em] uppercase font-bold animate-pulse">
                ESTADO DEL SISTEMA: FALLO BIOMÉTRICO
              </div>
              <h2 className="font-display-horror text-5xl md:text-7xl text-red-600 leading-none uppercase drop-shadow-[0_0_20px_rgba(220,38,38,0.8)] select-none">
                HAS CAÍDO
              </h2>

              <div className="mt-6 flex flex-col items-center gap-1">
                <div className="w-44 h-[1px] bg-outline-variant/40" />
                <p className="font-status-code text-xs text-on-surface-variant flex items-center gap-1">
                  SUJETO REGISTRADO:{' '}
                  <span className="text-primary font-bold">{subjectName.toUpperCase()}</span>
                </p>
                <p className="font-status-code text-sm text-on-surface-variant mt-1.5 flex items-center gap-1.5">
                  TIEMPO SOBREVIVIDO:{' '}
                  <span className="text-primary font-bold text-lg font-mono tracking-tight glow-text-red">
                    {formatTime(secondsSurvived)}
                  </span>
                </p>
                <p className="font-status-code text-[11px] text-outline italic">
                  * Evadió un total de {assassins.length} asesinos activos.
                </p>
                <div className="w-44 h-[1px] bg-outline-variant/40 mt-1" />
              </div>

              {/* Action layout grids */}
              <div className="mt-8 flex flex-col sm:flex-row gap-3.5 w-full max-w-sm">
                <button
                  onClick={() => {
                    horrorAudio.init();
                    startNewGame();
                  }}
                  className="flex-1 bg-primary-container border border-primary px-6 py-4 font-label-caps text-xs text-white hover:bg-primary hover:text-black active:scale-95 transition-all uppercase tracking-wider font-bold cursor-pointer"
                >
                  Reintentar
                </button>
                <button
                  onClick={() => {
                    horrorAudio.init();
                    horrorAudio.playClick();
                    setPhase('MENU');
                  }}
                  className="flex-1 border border-outline-variant bg-black px-6 py-4 font-label-caps text-xs text-on-primary-fixed-variant hover:border-primary hover:text-white transition-all uppercase tracking-wider font-semibold cursor-pointer"
                >
                  Menú Principal
                </button>
              </div>
            </div>

            {/* Absolute Arena brackets */}
            <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-primary/70"></div>
            <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-primary/70"></div>
            <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-primary/70"></div>
            <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-primary/70"></div>
          </div>
        )}
      </main>

      {/* FOOTER MULTI LINKS */}
      <Footer
        onSelectTab={(tab) => {
          setActiveTab(tab);
          if (phase === 'MENU') {
            setPhase('PLAYING');
            startNewGame();
          }
        }}
        onExitClick={phase === 'PLAYING' ? handleExitGameAction : () => (window as any).close?.()}
      />

      {/* MODAL 1: HIGH SCORES HISTORIAL OVERLAY */}
      {showLeaderboard && <Leaderboard highscores={highscores} onClose={() => setShowLeaderboard(false)} />}

      {/* MODAL 2: DETAILED HELP / SCI-FI MANUAL GUIDE */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md font-status-code">
          <div className="relative w-full max-w-lg bg-surface border border-outline-variant p-6 shadow-[0_0_50px_rgba(0,0,0,1)] flex flex-col max-h-[85vh] overflow-hidden">
            
            {/* Brackets */}
            <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-primary"></div>
            <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-primary"></div>
            <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-primary"></div>
            <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-primary"></div>

            <div className="flex justify-between items-center border-b border-outline-variant pb-3 mb-4 mt-2">
              <span className="font-label-caps text-xs text-primary flex items-center gap-1.5 uppercase font-bold">
                <BadgeHelp className="w-5 h-5 text-primary" /> Manual de Supervivencia (Sector 7)
              </span>
              <button
                onClick={() => {
                  horrorAudio.init();
                  horrorAudio.playClick();
                  setShowHelpModal(false);
                }}
                className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
              >
                Cerrar
              </button>
            </div>

            <div className="flex-grow overflow-y-auto pr-1 flex flex-col gap-4 text-xs text-on-surface-variant leading-relaxed">
              <div>
                <h4 className="font-bold text-primary font-label-caps uppercase mb-1">1. Objetivo</h4>
                <p className="font-sans">
                  Has sido ingresado al cuadrante hostil. Tu único objetivo es <strong>SOBREVIVIR</strong>. El vacío está repleto de asesinos depredadores altamente tecnificados que te persiguen incansablemente por todo el mapa. Cada 15 segundos surgirá un asesino adicional de naturaleza distinta.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-primary font-label-caps uppercase mb-1">2. Controles de Movimiento</h4>
                <p className="font-sans mb-1">
                  Configura tus preferencias en la pestaña <strong>SYSTEM</strong> de la barra izquierda:
                </p>
                <ul className="list-disc list-inside space-y-1 pl-1 font-sans">
                  <li><strong>Controles Teclado:</strong> Pulsa <kbd className="bg-outline-variant/10 px-1 border border-outline-variant/30 text-[10px]">W A S D</kbd> o las teclas de flechas correspondientes.</li>
                  <li><strong>Controles Ratón:</strong> El núcleo es atraído suavemente por tu cursor/puntero sobre la arena.</li>
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-primary font-label-caps uppercase mb-1">3. Especies de Asesinos</h4>
                <div className="flex flex-col gap-2 font-sans pl-1">
                  <div className="border border-outline-variant/20 p-2 bg-black/25">
                    <span className="text-red-400 font-bold font-mono">■ UNIDAD ALFA (Triángulo Rojo):</span> Persigue directamente con ritmo constante. Su velocidad incrementa progresivamente con el tiempo.
                  </div>
                  <div className="border border-outline-variant/20 p-2 bg-black/25">
                    <span className="text-amber-400 font-bold font-mono">▲ ACECHADOR RÁPIDO (Triángulo Ámbar):</span> Persigue lenta, pero frena y se bloquea temporalmente para asestar una lunge-embestida destructiva a velocidad triple.
                  </div>
                  <div className="border border-outline-variant/20 p-2 bg-black/25">
                    <span className="text-fuchsia-400 font-bold font-mono">◆ ESPECTRO CERO (Triángulo Translúcido):</span> Se desvanece de tu espectro de visión constantemente, volviéndose invisible y sumamente peligroso.
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-primary font-label-caps uppercase mb-1">4. Uso de Suministros</h4>
                <p className="font-sans">
                  Recoge contenedores brillantes en el mapa. Actívalos pulsando las teclas:
                </p>
                <div className="grid grid-cols-3 gap-2 text-center mt-1.5">
                  <div className="border border-amber-500/30 p-2 bg-amber-500/5">
                    <kbd className="bg-black text-[10px] px-1.5 border border-outline-variant">Tecla [1]</kbd>
                    <div className="text-[10px] text-amber-400 font-bold mt-1">ADRENALINA</div>
                  </div>
                  <div className="border border-cyan-500/30 p-2 bg-cyan-500/5">
                    <kbd className="bg-black text-[10px] px-1.5 border border-outline-variant">Tecla [2]</kbd>
                    <div className="text-[10px] text-cyan-400 font-bold mt-1">ESCUDO</div>
                  </div>
                  <div className="border border-fuchsia-500/30 p-2 bg-fuchsia-500/5">
                    <kbd className="bg-black text-[10px] px-1.5 border border-outline-variant">Tecla [3]</kbd>
                    <div className="text-[10px] text-fuchsia-400 font-bold mt-1">PULSO EMP</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 border-t border-outline-variant/20 pt-2 text-center">
              <button
                onClick={() => {
                  horrorAudio.init();
                  horrorAudio.playClick();
                  setShowHelpModal(false);
                }}
                className="w-full text-center border border-primary text-primary hover:bg-primary hover:text-black py-2 text-xs font-label-caps"
              >
                ENTENDIDO, VOLVER AL SISTEMA
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
