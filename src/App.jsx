import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const buttonLabels = [
  'C', '⌫', '(', ')',
  '/', '√', 'log', 'abs',
  '*', '7', '8', '9',
  '-', '4', '5', '6',
  '+', '1', '2', '3',
  '^', '0', '.', '%',
  '='
];

const symbolLabels = ['+', '-', '*', '/', '^', '=', '(', ')', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '%'];

function App() {
  const canvasRef = useRef(null);
  const toastRef = useRef(null);
  const [fallbackVisible, setFallbackVisible] = useState(false);
  const [fallbackExpression, setFallbackExpression] = useState('0');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let rafId;
    let currentExpression = '0';
    let hoveredButton = null;
    const scene = new THREE.Scene();
    scene.background = null;
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    camera.position.set(0, 0, 6);
    camera.lookAt(0, 0, 0);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);
    const pointLight = new THREE.PointLight(0x4444ff, 0.5, 100);
    pointLight.position.set(-5, 5, 5);
    scene.add(pointLight);
    const pointLight2 = new THREE.PointLight(0xff4444, 0.3, 100);
    pointLight2.position.set(5, -5, 5);
    scene.add(pointLight2);
    const pointLight3 = new THREE.PointLight(0x44ff44, 0.3, 100);
    pointLight3.position.set(-5, -5, 5);
    scene.add(pointLight3);

    const toastEl = toastRef.current;
    const showToast = (message) => {
      if (!toastEl) return;
      toastEl.textContent = message;
      toastEl.classList.add('visible');
      window.clearTimeout(showToast.timeout);
      showToast.timeout = window.setTimeout(() => toastEl.classList.remove('visible'), 2400);
    };

    const showFallback = () => setFallbackVisible(true);

    function createBackgroundTexture() {
      const canvasTexture = document.createElement('canvas');
      const context = canvasTexture.getContext('2d');
      canvasTexture.width = 1024;
      canvasTexture.height = 1024;

      const gradient = context.createRadialGradient(512, 512, 0, 512, 512, 1024);
      gradient.addColorStop(0, 'rgba(50, 120, 255, 0.45)');
      gradient.addColorStop(0.35, 'rgba(35, 60, 150, 0.18)');
      gradient.addColorStop(1, 'rgba(2, 8, 22, 0)');
      context.fillStyle = gradient;
      context.fillRect(0, 0, 1024, 1024);

      for (let i = 0; i < 180; i++) {
        const x = Math.random() * 1024;
        const y = Math.random() * 1024;
        const radius = Math.random() * 3 + 0.75;
        context.fillStyle = `rgba(255,255,255,${(Math.random() * 0.14 + 0.06).toFixed(3)})`;
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fill();
      }

      for (let i = 0; i < 8; i++) {
        const x = Math.random() * 1024;
        const y = Math.random() * 1024;
        const size = Math.random() * 180 + 80;
        const glow = context.createRadialGradient(x, y, 0, x, y, size);
        glow.addColorStop(0, 'rgba(120, 200, 255, 0.18)');
        glow.addColorStop(0.5, 'rgba(120, 200, 255, 0.04)');
        glow.addColorStop(1, 'rgba(120, 200, 255, 0)');
        context.fillStyle = glow;
        context.fillRect(x - size, y - size, size * 2, size * 2);
      }

      const texture = new THREE.CanvasTexture(canvasTexture);
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return texture;
    }

    const bgGeometry = new THREE.PlaneGeometry(24, 24);
    const bgTexture = createBackgroundTexture();
    bgTexture.wrapS = THREE.RepeatWrapping;
    bgTexture.wrapT = THREE.RepeatWrapping;
    bgTexture.repeat.set(1.8, 1.8);
    const bgMaterial = new THREE.MeshBasicMaterial({ map: bgTexture, transparent: true, opacity: 0.65, depthWrite: false });
    const bgMesh = new THREE.Mesh(bgGeometry, bgMaterial);
    bgMesh.position.set(0, 0, -6);
    scene.add(bgMesh);

    const panelGeometry = new THREE.PlaneGeometry(5.2, 6.2, 1, 1);
    const panelMaterial = new THREE.MeshStandardMaterial({ color: 0x071526, roughness: 0.4, metalness: 0.05, side: THREE.DoubleSide });
    const panelMesh = new THREE.Mesh(panelGeometry, panelMaterial);
    panelMesh.position.set(0, 0.8, -0.2);
    scene.add(panelMesh);

    const starCount = 260;
    const starGeometry = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const radius = 8 + Math.random() * 7;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      starPositions[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
      starPositions[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * radius * 0.35;
      starPositions[i * 3 + 2] = Math.cos(phi) * radius;
    }
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const stars = new THREE.Points(
      starGeometry,
      new THREE.PointsMaterial({ color: 0xddeeff, size: 0.08, transparent: true, opacity: 0.55, depthWrite: false })
    );
    scene.add(stars);

    const glowRing = new THREE.Mesh(
      new THREE.RingGeometry(3.5, 4.1, 64),
      new THREE.MeshBasicMaterial({ color: 0x86d5ff, transparent: true, opacity: 0.08, side: THREE.DoubleSide })
    );
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.set(0, 0, -4.5);
    scene.add(glowRing);

    function createButtonTexture(text, isDisplay = false) {
      const canvasTexture = document.createElement('canvas');
      const context = canvasTexture.getContext('2d');
      if (isDisplay) {
        canvasTexture.width = 1024;
        canvasTexture.height = 220;
      } else {
        canvasTexture.width = 192;
        canvasTexture.height = 192;
      }

      if (isDisplay) {
        context.fillStyle = 'rgba(10, 16, 32, 0.98)';
        context.fillRect(0, 0, canvasTexture.width, canvasTexture.height);
        context.strokeStyle = 'rgba(255,255,255,0.18)';
        context.lineWidth = 12;
        context.strokeRect(16, 16, canvasTexture.width - 32, canvasTexture.height - 32);
        context.fillStyle = 'rgba(12, 18, 36, 0.98)';
        context.fillRect(18, 18, canvasTexture.width - 36, canvasTexture.height - 36);
        context.fillStyle = '#f9fbff';
        // Auto-scale font to fit the display area
        let fontSize = 120;
        context.font = `bold ${fontSize}px Arial`;
        const maxWidth = canvasTexture.width - 120;
        while (fontSize > 28 && context.measureText(text).width > maxWidth) {
          fontSize -= 6;
          context.font = `bold ${fontSize}px Arial`;
        }
        context.textAlign = 'right';
        context.textBaseline = 'middle';
        const xPos = canvasTexture.width - 50;
        context.fillText(text, xPos, canvasTexture.height / 2 + 2);
        context.strokeStyle = 'rgba(255,255,255,0.16)';
        context.lineWidth = Math.max(4, Math.floor(fontSize / 15));
        context.strokeText(text, xPos, canvasTexture.height / 2 + 2);
      } else {
        const bgGradient = context.createLinearGradient(0, 0, 0, canvasTexture.height);
        bgGradient.addColorStop(0, 'rgba(20, 35, 75, 0.95)');
        bgGradient.addColorStop(0.5, 'rgba(10, 20, 45, 0.95)');
        bgGradient.addColorStop(1, 'rgba(5, 12, 28, 0.95)');
        context.fillStyle = bgGradient;
        context.fillRect(0, 0, canvasTexture.width, canvasTexture.height);
        context.strokeStyle = 'rgba(255,255,255,0.20)';
        context.lineWidth = 5;
        context.strokeRect(10, 10, canvasTexture.width - 20, canvasTexture.height - 20);
        context.fillStyle = 'rgba(8, 16, 32, 0.98)';
        context.fillRect(12, 12, canvasTexture.width - 24, canvasTexture.height - 24);

        const innerGlow = context.createLinearGradient(0, 0, 0, canvasTexture.height);
        innerGlow.addColorStop(0, 'rgba(255,255,255,0.18)');
        innerGlow.addColorStop(0.4, 'rgba(255,255,255,0)');
        context.fillStyle = innerGlow;
        context.fillRect(12, 12, canvasTexture.width - 24, canvasTexture.height / 2.2);

        context.shadowColor = 'rgba(0, 0, 0, 0.35)';
        context.shadowBlur = 8;
        context.shadowOffsetX = 0;
        context.shadowOffsetY = 3;
        context.fillStyle = 'rgba(0,0,0,0.25)';
        const buttonFontSize = text.length > 2 ? 40 : 54;
        context.font = `bold ${buttonFontSize}px Arial`;
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(text, canvasTexture.width / 2 + 2, canvasTexture.height / 2 + 4);
        context.shadowColor = 'transparent';
        context.fillStyle = '#ecf7ff';
        context.fillText(text, canvasTexture.width / 2, canvasTexture.height / 2);
        context.strokeStyle = 'rgba(255,255,255,0.25)';
        context.lineWidth = 3;
        context.strokeText(text, canvasTexture.width / 2, canvasTexture.height / 2);

        const highlight = context.createRadialGradient(canvasTexture.width * 0.3, canvasTexture.height * 0.25, 0, canvasTexture.width * 0.3, canvasTexture.height * 0.25, canvasTexture.width * 0.4);
        highlight.addColorStop(0, 'rgba(255,255,255,0.28)');
        highlight.addColorStop(1, 'rgba(255,255,255,0)');
        context.fillStyle = highlight;
        context.fillRect(10, 10, canvasTexture.width / 1.1, canvasTexture.height / 1.8);
      }

      const texture = new THREE.CanvasTexture(canvasTexture);
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.needsUpdate = true;
      return texture;
    }

    const buttons = [];
    buttonLabels.forEach((label, index) => {
      const geometry = new THREE.BoxGeometry(0.75, 0.75, 0.12);
      const material = new THREE.MeshPhongMaterial({
        map: createButtonTexture(label),
        shininess: 120,
        transparent: false,
        opacity: 1,
        emissive: 0x2a4a8a,
        emissiveIntensity: 0.35
      });
      const button = new THREE.Mesh(geometry, material);
      button.userData = { label };
      const row = Math.floor(index / 4);
      const col = index % 4;
      button.position.set(col * 0.8 - 1.1, -row * 0.8 + 1.6, 0);
      // Place '=' at the leftmost bottom position to align with the left edge
      if (label === '=') {
        button.position.set(-1.1, -3.2, 0);
        button.userData.noHover = true;
      }
      scene.add(button);
      buttons.push(button);
    });

    const displayGeometry = new THREE.BoxGeometry(4.2, 0.8, 0.1);
    let displayTexture = createButtonTexture('0', true);
    const displayMaterial = new THREE.MeshPhongMaterial({
      map: displayTexture,
      shininess: 100,
      emissive: 0x111111,
      transparent: false,
      opacity: 1
    });
    const displayMesh = new THREE.Mesh(displayGeometry, displayMaterial);
    displayMesh.position.set(0, 2.8, 0);
    scene.add(displayMesh);

    const cubeGeometry = new THREE.BoxGeometry(0.1, 0.1, 0.1);
    const cubeMaterial = new THREE.MeshLambertMaterial({ color: 0x888888, transparent: true, opacity: 0.4 });
    const animatedCubes = [];
    for (let i = 0; i < 20; i++) {
      const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
      cube.position.set((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
      cube.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      scene.add(cube);
      animatedCubes.push(cube);
    }

    function createSymbolTexture(symbol) {
      const canvasTexture = document.createElement('canvas');
      const context = canvasTexture.getContext('2d');
      canvasTexture.width = 128;
      canvasTexture.height = 128;
      context.fillStyle = 'rgba(255,255,255,0.08)';
      context.fillRect(0, 0, 128, 128);
      context.strokeStyle = 'rgba(255,255,255,0.25)';
      context.lineWidth = 4;
      context.strokeRect(6, 6, 116, 116);
      context.fillStyle = 'rgba(255,255,255,0.92)';
      context.font = 'bold 72px Arial';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(symbol, 64, 64);
      return new THREE.CanvasTexture(canvasTexture);
    }

    function makeFloatingSymbol(symbol, existingPositions) {
      const geometry = new THREE.PlaneGeometry(0.8, 0.8);
      const texture = createSymbolTexture(symbol);
      const material = new THREE.MeshPhongMaterial({
        map: texture,
        transparent: true,
        shininess: 50,
        emissive: 0x001122,
        opacity: 0.7,
        side: THREE.DoubleSide
      });
      const mesh = new THREE.Mesh(geometry, material);
      let position;
      let attempts = 0;
      do {
        const radius = 4 + Math.random() * 3;
        const angle = Math.random() * Math.PI * 2;
        position = new THREE.Vector3(Math.cos(angle) * radius, (Math.random() - 0.5) * 4 + 0.5, Math.sin(angle) * radius);
        attempts++;
      } while (existingPositions.some(existing => existing.distanceTo(position) < 1.2) && attempts < 50);
      existingPositions.push(position.clone());
      mesh.position.copy(position);
      mesh.lookAt(camera.position);
      scene.add(mesh);
      return mesh;
    }

    const symbolPositions = [];
    const floatingSymbols = [];
    for (let i = 0; i < 40; i++) {
      const label = symbolLabels[i % symbolLabels.length];
      floatingSymbols.push(makeFloatingSymbol(label, symbolPositions));
    }

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    function onMouseMove(event) {
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = - (event.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      // No hover color change applied; keep buttons visually stable.
      raycaster.intersectObjects(buttons);
    }

    function appendToDisplay(value) {
      if (currentExpression === '0' && value !== '.' && value !== '^' && value !== '%') currentExpression = '';
      if (currentExpression === 'Error') currentExpression = '';
      currentExpression += value;
      updateDisplay();
    }

    function clearDisplay() {
      currentExpression = '0';
      updateDisplay();
    }

    function backspace() {
      if (currentExpression === 'Error') {
        clearDisplay();
        return;
      }
      if (currentExpression.length > 0) {
        currentExpression = currentExpression.slice(0, -1);
        if (currentExpression === '') currentExpression = '0';
        updateDisplay();
      }
    }

    function normalizeExpression(expression) {
      return expression
        .replace(/\^/g, '**')
        .replace(/\b(sqrt|log|abs)\s*\(/g, 'Math.$1(')
        .replace(/([0-9.]+)%/g, '($1/100)');
    }

    function updateDisplay() {
      displayTexture = createButtonTexture(currentExpression, true);
      displayMesh.material.map = displayTexture;
      displayMesh.material.needsUpdate = true;
    }

    function calculate() {
      try {
        const expression = normalizeExpression(currentExpression);
        const result = eval(expression);
        if (typeof result !== 'number' || !isFinite(result)) {
          throw new Error('Invalid result');
        }
        currentExpression = result.toString();
        updateDisplay();
      } catch (error) {
        currentExpression = 'Error';
        updateDisplay();
        showToast('Invalid expression');
      }
    }

    function onMouseClick(event) {
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = - (event.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(buttons);
      if (intersects.length > 0) {
        const clicked = intersects[0].object;
        const label = clicked.userData.label;
        if (label === '=') calculate();
        else if (label === 'C') clearDisplay();
        else if (label === '⌫') backspace();
        else if (label === '√') appendToDisplay('sqrt(');
        else if (label === 'log') appendToDisplay('log(');
        else if (label === 'abs') appendToDisplay('abs(');
        else appendToDisplay(label);
      }
    }

    function onKeyDown(event) {
      const key = event.key;
      if (key >= '0' && key <= '9') appendToDisplay(key);
      else if (key === '+' || key === '-' || key === '*' || key === '/') appendToDisplay(key);
      else if (key === '.') appendToDisplay('.');
      else if (key === '^') appendToDisplay('^');
      else if (key === '%') appendToDisplay('%');
      else if (key === '(' || key === ')') appendToDisplay(key);
      else if (key === 'Enter' || key === '=') {
        event.preventDefault();
        calculate();
      } else if (key === 'Backspace') {
        event.preventDefault();
        backspace();
      } else if (key === 'Delete') {
        event.preventDefault();
        clearDisplay();
      } else if (key === 'c' || key === 'C') {
        clearDisplay();
      }
    }

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('click', onMouseClick);
    window.addEventListener('keydown', onKeyDown);

    function animate() {
      rafId = requestAnimationFrame(animate);
      animatedCubes.forEach(cube => {
        cube.rotation.x += 0.01;
        cube.rotation.y += 0.01;
      });
      floatingSymbols.forEach((symbol, index) => {
        symbol.lookAt(camera.position);
        symbol.position.y += Math.sin(Date.now() * 0.0005 + index * 0.7) * 0.004;
        symbol.position.x += Math.cos(Date.now() * 0.00045 + index * 0.4) * 0.0007;
        symbol.material.opacity = 0.55 + Math.sin(Date.now() * 0.0014 + index) * 0.06;
      });
      stars.rotation.y += 0.00018;
      stars.rotation.x += 0.00006;
      bgTexture.offset.x += 0.00048;
      bgTexture.offset.y += 0.00028;
      bgMesh.rotation.z += 0.00024;
      renderer.render(scene, camera);
    }

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', onResize);
    updateDisplay();
    animate();

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('click', onMouseClick);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      window.clearTimeout(showToast.timeout);
      cancelAnimationFrame(rafId);
      renderer.dispose();
    };
  }, []);

  const fallbackAppend = (value) => {
    setFallbackExpression((current) => {
      const next = current === '0' && value !== '.' && value !== '^' ? '' : current === 'Error' ? '' : current;
      return next + value;
    });
  };

  const fallbackClear = () => setFallbackExpression('0');

  const fallbackBackspace = () => {
    setFallbackExpression((current) => {
      if (current.length <= 1) return '0';
      return current.slice(0, -1);
    });
  };

  const fallbackEval = () => {
    try {
      let expression = fallbackExpression.replace(/\^/g, '**');
      expression = expression.replace(/\b(sqrt|log|abs)\s*\(/g, 'Math.$1(');
      expression = expression.replace(/([0-9.]+)%/g, '($1/100)');
      const result = eval(expression);
      if (typeof result !== 'number' || !isFinite(result)) {
        throw new Error('Invalid result');
      }
      setFallbackExpression(result.toString());
    } catch {
      setFallbackExpression('Error');
    }
  };

  // Enable keyboard typing for the fallback calculator
  useEffect(() => {
    function handleFallbackKey(e) {
      if (!fallbackVisible) return;
      const key = e.key;
      if (key >= '0' && key <= '9') {
        setFallbackExpression((current) => (current === '0' || current === 'Error') ? key : current + key);
      } else if (['+', '-', '*', '/', '.', '^', '%', '(', ')'].includes(key)) {
        setFallbackExpression((current) => (current === '0' || current === 'Error') ? key : current + key);
      } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        fallbackEval();
      } else if (key === 'Backspace') {
        e.preventDefault();
        fallbackBackspace();
      } else if (key === 'Delete') {
        e.preventDefault();
        fallbackClear();
      } else if (key === 'c' || key === 'C') {
        fallbackClear();
      }
    }
    window.addEventListener('keydown', handleFallbackKey);
    return () => window.removeEventListener('keydown', handleFallbackKey);
  }, [fallbackVisible, fallbackExpression]);

  return (
    <>
      <div className="toast" ref={toastRef} aria-live="polite" />
      <div className="background-wrap">
        <div className="blob blob1" />
        <div className="blob blob2" />
        <div className="blob blob3" />
        <div className="grid" />
      </div>
      <div className="ui-shell">
        <div className="ui-shell__plate" />
        <div className="ui-shell__title">3D Arithmetic Calculator</div>
      </div>
      <canvas id="canvas" ref={canvasRef} style={{ display: fallbackVisible ? 'none' : 'block' }} />
      <div className="fallback" style={{ display: fallbackVisible ? 'flex' : 'none' }}>
        <div className="fallback-box">
          <h1>Fallback Calculator</h1>
          <input
            id="fallback-display"
            className="fallback-display"
            type="text"
            value={fallbackExpression}
            onChange={(e) => setFallbackExpression(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); fallbackEval(); } }}
          />
          <div className="fallback-buttons">
            <button className="fallback-button clear" type="button" onClick={fallbackClear}>C</button>
            <button className="fallback-button" type="button" onClick={fallbackBackspace}>⌫</button>
            <button className="fallback-button" type="button" onClick={() => fallbackAppend('(')}>(</button>
            <button className="fallback-button" type="button" onClick={() => fallbackAppend(')')}>)</button>
            <button className="fallback-button operator" type="button" onClick={() => fallbackAppend('/')}>/</button>
            <button className="fallback-button" type="button" onClick={() => fallbackAppend('sqrt(')}>√</button>
            <button className="fallback-button" type="button" onClick={() => fallbackAppend('log(')}>log</button>
            <button className="fallback-button" type="button" onClick={() => fallbackAppend('abs(')}>abs</button>
            <button className="fallback-button operator" type="button" onClick={() => fallbackAppend('*')}>*</button>
            <button className="fallback-button" type="button" onClick={() => fallbackAppend('7')}>7</button>
            <button className="fallback-button" type="button" onClick={() => fallbackAppend('8')}>8</button>
            <button className="fallback-button" type="button" onClick={() => fallbackAppend('9')}>9</button>
            <button className="fallback-button operator" type="button" onClick={() => fallbackAppend('-')}>-</button>
            <button className="fallback-button" type="button" onClick={() => fallbackAppend('4')}>4</button>
            <button className="fallback-button" type="button" onClick={() => fallbackAppend('5')}>5</button>
            <button className="fallback-button" type="button" onClick={() => fallbackAppend('6')}>6</button>
            <button className="fallback-button operator" type="button" onClick={() => fallbackAppend('+')}>+</button>
            <button className="fallback-button" type="button" onClick={() => fallbackAppend('1')}>1</button>
            <button className="fallback-button" type="button" onClick={() => fallbackAppend('2')}>2</button>
            <button className="fallback-button" type="button" onClick={() => fallbackAppend('3')}>3</button>
            <button className="fallback-button operator" type="button" onClick={() => fallbackAppend('^')}>^</button>
            <button className="fallback-button" type="button" onClick={() => fallbackAppend('0')}>0</button>
            <button className="fallback-button" type="button" onClick={() => fallbackAppend('.')}>.</button>
            <button className="fallback-button" type="button" onClick={() => fallbackAppend('%')}>%</button>
            <button className="fallback-button enter" type="button" onClick={fallbackEval}>=</button>
          </div>
        </div>
      </div>
    </>
  );
}

export default App;
