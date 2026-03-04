(function () {
  // --- 1. Setup Scene ---
  const container = document.getElementById("canvas-container");
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050510);
  scene.fog = new THREE.Fog(0x050510, 20, 60);

  const aspect = window.innerWidth / window.innerHeight;
  const frustumSize = 25;
  const camera = new THREE.OrthographicCamera(
    (frustumSize * aspect) / -2,
    (frustumSize * aspect) / 2,
    frustumSize / 2,
    frustumSize / -2,
    1,
    1000,
  );

  camera.position.set(20, 10, 20);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: false });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  if (container.firstChild) container.removeChild(container.firstChild);
  container.appendChild(renderer.domElement);

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
  scene.add(ambientLight);
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.5);
  dirLight.position.set(10, 20, 10);
  scene.add(dirLight);

  // --- Function สร้าง Texture หัวใจพิกเซล ---
  function createPixelHeartTexture() {
    const c = document.createElement("canvas");
    c.width = 32;
    c.height = 32;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#ff3366"; // สีชมพูเข้ม

    // วาดสี่เหลี่ยมประกอบกันเป็นรูปหัวใจ (Pixel Art 8-bit style)
    // แถวบน
    ctx.fillRect(4, 4, 8, 8);
    ctx.fillRect(20, 4, 8, 8);
    // ตรงกลาง
    ctx.fillRect(0, 12, 32, 8);
    // แถวล่างไล่ระดับ
    ctx.fillRect(4, 20, 24, 6);
    ctx.fillRect(8, 26, 16, 4);
    ctx.fillRect(12, 30, 8, 2);

    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter; // ให้ภาพคมเป็นพิกเซล ไม่เบลอ
    tex.minFilter = THREE.NearestFilter;
    return tex;
  }

  // --- 2. Voxel Heart Construction ---
  const pixelMap = [
    [0, 0, 1, 1, 0, 0, 0, 1, 1, 0, 0],
    [0, 1, 2, 2, 1, 0, 1, 2, 2, 1, 0],
    [1, 2, 3, 3, 2, 1, 2, 3, 3, 2, 1],
    [1, 2, 3, 3, 3, 2, 3, 3, 3, 2, 1],
    [1, 2, 3, 3, 3, 3, 3, 3, 3, 2, 1],
    [0, 1, 2, 3, 3, 3, 3, 3, 2, 1, 0],
    [0, 0, 1, 2, 3, 3, 3, 2, 1, 0, 0],
    [0, 0, 0, 1, 2, 3, 2, 1, 0, 0, 0],
    [0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
  ];

  const heartGroup = new THREE.Group();
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);

  const matBorder = new THREE.MeshLambertMaterial({ color: 0xcc0044 });
  const matInner = new THREE.MeshLambertMaterial({ color: 0xff66aa });
  const matHighlight = new THREE.MeshLambertMaterial({ color: 0xffffff });

  pixelMap.forEach((row, yIndex) => {
    row.forEach((val, xIndex) => {
      if (val === 0) return;
      let mat;
      if (val === 1) mat = matBorder;
      else if (val === 2) mat = matInner;
      else if (val === 3) mat = matHighlight;
      const voxel = new THREE.Mesh(boxGeo, mat);
      voxel.position.x = xIndex - row.length / 2;
      voxel.position.y = pixelMap.length - yIndex - pixelMap.length / 2;
      voxel.position.z = 0;
      heartGroup.add(voxel);
    });
  });
  scene.add(heartGroup);

  // --- 3. Rainbow Trail ---
  const trailGroup = new THREE.Group();
  scene.add(trailGroup);
  const trailColors = [0x9933ff, 0xff00cc, 0xff9933, 0xffffcc];
  const trailSegments = 40;
  const trailMeshes = [];
  const dummy = new THREE.Object3D();

  for (let i = 0; i < 4; i++) {
    const trailGeo = new THREE.BoxGeometry(1, 1, 1);
    const trailMat = new THREE.MeshBasicMaterial({ color: trailColors[i] });
    const rowMesh = new THREE.InstancedMesh(trailGeo, trailMat, trailSegments);
    rowMesh.position.y = (1.5 - i) * 1.0;
    rowMesh.position.z = -0.5;
    trailGroup.add(rowMesh);
    trailMeshes.push(rowMesh);
  }

  // --- 4. Starfield (ดาว) ---
  const starGeo = new THREE.BufferGeometry();
  const starCount = 200; // ลดจำนวนดาวลงหน่อย เพื่อให้หัวใจเด่นขึ้น
  const starPos = [];
  const starSpeeds = [];

  for (let i = 0; i < starCount; i++) {
    starPos.push((Math.random() - 0.5) * 100);
    starPos.push((Math.random() - 0.5) * 60);
    starPos.push((Math.random() - 0.5) * 40 - 10);
    starSpeeds.push(0.2 + Math.random() * 0.5);
  }
  starGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(starPos, 3),
  );
  const starMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.5,
    transparent: true,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // --- 5. Background Hearts (หัวใจจิ๋วเต็มท้องฟ้า) ---
  const bgHeartGeo = new THREE.BufferGeometry();
  const bgHeartCount = 150; // จำนวนหัวใจในฉากหลัง
  const bgHeartPos = [];
  const bgHeartSpeeds = [];
  const bgHeartOffsets = []; // ไว้ส่ายไปมา

  for (let i = 0; i < bgHeartCount; i++) {
    bgHeartPos.push((Math.random() - 0.5) * 100);
    bgHeartPos.push((Math.random() - 0.5) * 60);
    bgHeartPos.push((Math.random() - 0.5) * 50 - 5); // กระจายความลึก
    bgHeartSpeeds.push(0.1 + Math.random() * 0.3); // ความเร็วช้ากว่าดาวนิดหน่อย
    bgHeartOffsets.push(Math.random() * Math.PI * 2);
  }

  bgHeartGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(bgHeartPos, 3),
  );

  const bgHeartMat = new THREE.PointsMaterial({
    map: createPixelHeartTexture(),
    size: 10.0, // ปรับขนาดเพิ่มขึ้นเป็น 5.0 ตามที่ขอครับ
    transparent: true,
    opacity: 0.8,
    alphaTest: 0.5, // ตัดขอบให้คมชัดแบบ Pixel
  });

  const bgHearts = new THREE.Points(bgHeartGeo, bgHeartMat);
  scene.add(bgHearts);

  // --- 6. Interaction & Animation ---
  let time = 0;
  let speedMultiplier = 1;
  let targetSpeed = 1;

  const mouse = new THREE.Vector2();
  const targetRotation = new THREE.Vector2();

  window.addEventListener("mousemove", (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  window.addEventListener("mousedown", () => {
    targetSpeed = 5;
  });
  window.addEventListener("mouseup", () => {
    targetSpeed = 1;
  });
  window.addEventListener("touchstart", () => {
    targetSpeed = 5;
  });
  window.addEventListener("touchend", () => {
    targetSpeed = 1;
  });

  window.addEventListener("resize", () => {
    const aspect = window.innerWidth / window.innerHeight;
    camera.left = (frustumSize * aspect) / -2;
    camera.right = (frustumSize * aspect) / 2;
    camera.top = frustumSize / 2;
    camera.bottom = frustumSize / -2;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  function animate() {
    requestAnimationFrame(animate);

    speedMultiplier += (targetSpeed - speedMultiplier) * 0.1;
    time += 0.1 * speedMultiplier;

    // Animate Main Heart
    const bobY = Math.sin(time * 0.5) * 1.5;
    heartGroup.position.y = bobY;

    targetRotation.x = mouse.y * 0.3;
    targetRotation.y = mouse.x * 0.3;
    heartGroup.rotation.x += (targetRotation.x - heartGroup.rotation.x) * 0.1;
    heartGroup.rotation.y += (targetRotation.y - heartGroup.rotation.y) * 0.1;

    if (speedMultiplier > 2) {
      heartGroup.position.x = (Math.random() - 0.5) * 0.2;
      heartGroup.position.z = (Math.random() - 0.5) * 0.2;
    } else {
      heartGroup.position.x = 0;
      heartGroup.position.z = 0;
    }

    // Animate Rainbow Trail
    for (let r = 0; r < 4; r++) {
      const mesh = trailMeshes[r];
      for (let i = 0; i < trailSegments; i++) {
        const waveOffset = i * 0.3 + time * 0.5;
        const yPos = Math.sin(waveOffset) * 1.5;

        dummy.position.set(-i * 1.0 - 5, yPos, 0);

        const s = 1 - (i / trailSegments) * 0.5;
        dummy.scale.set(1, s, 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      mesh.position.y = (1.5 - r) * 1.0;
    }

    // Animate Stars
    const starPositions = stars.geometry.attributes.position.array;
    for (let i = 0; i < starCount; i++) {
      const i3 = i * 3;
      starPositions[i3] -= starSpeeds[i] * speedMultiplier;
      if (starPositions[i3] < -40) {
        starPositions[i3] = 40;
        starPositions[i3 + 1] = (Math.random() - 0.5) * 60;
      }
    }
    stars.geometry.attributes.position.needsUpdate = true;

    // Animate Background Hearts (New!)
    const heartPositions = bgHearts.geometry.attributes.position.array;
    for (let i = 0; i < bgHeartCount; i++) {
      const i3 = i * 3;
      // เคลื่อนที่ไปทางซ้ายเหมือนดาว (แต่ช้ากว่า)
      heartPositions[i3] -= bgHeartSpeeds[i] * speedMultiplier;

      // ส่ายขึ้นลงเล็กน้อยให้ดูน่ารัก
      heartPositions[i3 + 1] += Math.sin(time * 0.5 + bgHeartOffsets[i]) * 0.05;

      // วนลูปเมื่อหลุดจอ
      if (heartPositions[i3] < -40) {
        heartPositions[i3] = 40;
        heartPositions[i3 + 1] = (Math.random() - 0.5) * 60;
      }
    }
    bgHearts.geometry.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
  }

  animate();
})();
