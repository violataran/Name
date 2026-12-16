// Správce hry: generuje odpadky a hlídá cíl
AFRAME.registerComponent('game-manager', {
  init: function () {
    this.trashCount = 5;
    this.collected = 0;
    this.spawnTrash();
    
    // Posluchač pro sebrání odpadku
    this.el.addEventListener('trash-collected', () => {
      this.collected++;
      if (this.collected >= this.trashCount) {
        document.getElementById('win-text').setAttribute('value', 'Hotovo!');
      }
    });
  },
  
  spawnTrash: function () {
    const colors = ['#FF4500', '#1E90FF', '#FFD700', '#FF1493', '#8A2BE2'];
    for (let i = 0; i < this.trashCount; i++) {
      let trash = document.createElement('a-box');
      
      // Pozice v dosahu hráče (před ním)
      let x = (Math.random() - 0.5) * 1.5;
      let y = 0.8 + Math.random() * 0.5;
      let z = -0.4 - Math.random() * 0.6;
      
      trash.setAttribute('position', `${x} ${y} ${z}`);
      trash.setAttribute('scale', '0.1 0.1 0.1');
      trash.setAttribute('color', colors[i]);
      trash.setAttribute('class', 'trash');
      
      this.el.appendChild(trash);
    }
  }
});

// Interakce: detekce gesta štípnutí a sebrání odpadku
AFRAME.registerComponent('pinch-collector', {
  init: function () {
    // WebXR hand-tracking-controls emituje 'pinchstarted', když hráč spojí palec a ukazováček
    this.el.addEventListener('pinchstarted', this.onPinch.bind(this));
  },
  
  onPinch: function () {
    let trashItems = document.querySelectorAll('.trash');
    let handPos = new THREE.Vector3();
    this.el.object3D.getWorldPosition(handPos);
    
    trashItems.forEach(item => {
      let itemPos = new THREE.Vector3();
      item.object3D.getWorldPosition(itemPos);
      
      // Výpočet vzdálenosti mezi rukou a odpadkem
      let distance = handPos.distanceTo(itemPos);
      
      // Pokud je odpadek blízko ruky (např. méně než 20 cm)
      if (distance < 0.2) {
        item.parentNode.removeChild(item);
        this.el.sceneEl.emit('trash-collected');
      }
    });
  }
});
