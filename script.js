if (typeof THREE === 'undefined') {
    window.showFallback && window.showFallback();
} else {
    initThreeCalculator();
}

function initThreeCalculator() {
    // Initialize Three.js
    const scene = new THREE.Scene();
    scene.background = null;
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('canvas'), antialias: true, alpha: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    camera.position.set(0, 0, 6);
    camera.lookAt(0, 0, 0);

    // Add lights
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

    function createBackgroundTexture() {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 1024;
        canvas.height = 1024;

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

        const texture = new THREE.CanvasTexture(canvas);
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

    // Button labels
    const buttonLabels = [
        'C', '(', ')', '/',
        '7', '8', '9', '*',
        '4', '5', '6', '-',
        '1', '2', '3', '+',
        '0', '.', '=', '^'
    ];

    function createButtonTexture(text, isDisplay = false) {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        if (isDisplay) {
            canvas.width = 1024;
            canvas.height = 220;
        } else {
            canvas.width = 192;
            canvas.height = 192;
        }

        if (isDisplay) {
            context.fillStyle = 'rgba(10, 16, 32, 0.98)';
            context.fillRect(0, 0, canvas.width, canvas.height);
            context.strokeStyle = 'rgba(255,255,255,0.18)';
            context.lineWidth = 12;
            context.strokeRect(16, 16, canvas.width - 32, canvas.height - 32);
            context.fillStyle = 'rgba(12, 18, 36, 0.98)';
            context.fillRect(18, 18, canvas.width - 36, canvas.height - 36);
            context.fillStyle = '#f9fbff';
            context.font = 'bold 120px Arial';
            context.textAlign = 'right';
            context.textBaseline = 'middle';
            context.fillText(text, canvas.width - 50, canvas.height / 2 + 2);
            context.strokeStyle = 'rgba(255,255,255,0.16)';
            context.lineWidth = 8;
            context.strokeText(text, canvas.width - 50, canvas.height / 2 + 2);
            const texture = new THREE.CanvasTexture(canvas);
            texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
            texture.minFilter = THREE.LinearFilter;
            texture.magFilter = THREE.LinearFilter;
            texture.needsUpdate = true;
            return texture;
        }

        const bgGradient = context.createLinearGradient(0, 0, 0, canvas.height);
            bgGradient.addColorStop(0, 'rgba(20, 35, 75, 0.95)');
            bgGradient.addColorStop(0.5, 'rgba(10, 20, 45, 0.95)');
            bgGradient.addColorStop(1, 'rgba(5, 12, 28, 0.95)');
            context.fillStyle = bgGradient;
            context.fillRect(0, 0, canvas.width, canvas.height);
            context.strokeStyle = 'rgba(255,255,255,0.20)';
            context.lineWidth = 5;
            context.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
            context.fillStyle = 'rgba(8, 16, 32, 0.98)';
            context.fillRect(12, 12, canvas.width - 24, canvas.height - 24);

        const innerGlow = context.createLinearGradient(0, 0, 0, canvas.height);
        innerGlow.addColorStop(0, 'rgba(255,255,255,0.18)');
        innerGlow.addColorStop(0.4, 'rgba(255,255,255,0)');
        context.fillStyle = innerGlow;
        context.fillRect(12, 12, canvas.width - 24, canvas.height / 2.2);

        context.shadowColor = 'rgba(0, 0, 0, 0.35)';
        context.shadowBlur = 8;
        context.shadowOffsetX = 0;
        context.shadowOffsetY = 3;
        context.fillStyle = 'rgba(0,0,0,0.25)';
        context.font = 'bold 54px Arial';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(text, canvas.width / 2 + 2, canvas.height / 2 + 4);
        context.shadowColor = 'transparent';
        context.fillStyle = '#ecf7ff';
        context.fillText(text, canvas.width / 2, canvas.height / 2);
        context.strokeStyle = 'rgba(255,255,255,0.25)';
        context.lineWidth = 3;
        context.strokeText(text, canvas.width / 2, canvas.height / 2);

        const highlight = context.createRadialGradient(canvas.width * 0.3, canvas.height * 0.25, 0, canvas.width * 0.3, canvas.height * 0.25, canvas.width * 0.4);
        highlight.addColorStop(0, 'rgba(255,255,255,0.28)');
        highlight.addColorStop(1, 'rgba(255,255,255,0)');
        context.fillStyle = highlight;
        context.fillRect(10, 10, canvas.width / 1.1, canvas.height / 1.8);
        const texture = new THREE.CanvasTexture(canvas);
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
        button.userData = { label, originalMaterial: material };

        const row = Math.floor(index / 4);
        const col = index % 4;
        button.position.set(col * 0.8 - 1.1, -row * 0.8 + 1.6, 0);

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
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 128;
        canvas.height = 128;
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
        return new THREE.CanvasTexture(canvas);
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

    const symbolLabels = ['+', '-', '*', '/', '^', '=', '(', ')', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
    const symbolPositions = [];
    const floatingSymbols = [];
    for (let i = 0; i < 40; i++) {
        const label = symbolLabels[i % symbolLabels.length];
        floatingSymbols.push(makeFloatingSymbol(label, symbolPositions));
    }

    let currentExpression = '0';
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let hoveredButton = null;

    function onMouseMove(event) {
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = - (event.clientY / window.innerHeight) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(buttons);

        if (hoveredButton && hoveredButton !== intersects[0]?.object) {
            hoveredButton.material.emissive.setHex(0x000000);
            hoveredButton = null;
        }

        if (intersects.length > 0) {
            const button = intersects[0].object;
            button.material.emissive.setHex(0x222222);
            hoveredButton = button;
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
            else appendToDisplay(label);
        }
    }

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('click', onMouseClick);

    function onKeyDown(event) {
        const key = event.key;
        
        if (key >= '0' && key <= '9') {
            appendToDisplay(key);
        } else if (key === '+' || key === '-' || key === '*' || key === '/') {
            appendToDisplay(key);
        } else if (key === '.') {
            appendToDisplay('.');
        } else if (key === '^') {
            appendToDisplay('^');
        } else if (event.shiftKey && key === '^') {
            appendToDisplay('^');
        } else if (key === '(' || key === ')') {
            appendToDisplay(key);
        } else if (key === 'Enter' || key === '=') {
            event.preventDefault();
            calculate();
        } else if (key === 'Backspace') {
            event.preventDefault();
            if (currentExpression.length > 0) {
                currentExpression = currentExpression.slice(0, -1);
                if (currentExpression === '') currentExpression = '0';
                updateDisplay();
            }
        } else if (key === 'c' || key === 'C') {
            clearDisplay();
        }
    }

    window.addEventListener('keydown', onKeyDown);

    function appendToDisplay(value) {
        if (currentExpression === '0' && value !== '.' && value !== '^') currentExpression = '';
        if (currentExpression === 'Error') currentExpression = '';
        currentExpression += value;
        updateDisplay();
    }

    function clearDisplay() {
        currentExpression = '0';
        updateDisplay();
    }

    function normalizeExpression(expression) {
        return expression
            .replace(/\^/g, '**')
            .replace(/\b(sqrt|log|abs)\s*\(/g, 'Math.$1(')
            .replace(/([0-9.]+)%/g, '($1/100)');
    }

    function showToast(message) {
        const toast = document.getElementById('toast');
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add('visible');
        clearTimeout(showToast.timeout);
        showToast.timeout = setTimeout(() => toast.classList.remove('visible'), 2400);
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

    let time = 0;

    function animate() {
        requestAnimationFrame(animate);
        time += 0.02;
        animatedCubes.forEach(cube => {
            cube.rotation.x += 0.01;
            cube.rotation.y += 0.01;
        });
        floatingSymbols.forEach((symbol, index) => {
            symbol.lookAt(camera.position);
            symbol.position.y += Math.sin(time + index * 0.7) * 0.004;
            symbol.position.x += Math.cos(time * 0.9 + index * 0.4) * 0.0007;
            symbol.material.opacity = 0.55 + Math.sin(time * 1.4 + index) * 0.06;
        });
        stars.rotation.y += 0.00018;
        stars.rotation.x += 0.00006;
        bgTexture.offset.x += 0.00048;
        bgTexture.offset.y += 0.00028;
        bgMesh.rotation.z += 0.00024;
        renderer.render(scene, camera);
    }

    updateDisplay();
    animate();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}
