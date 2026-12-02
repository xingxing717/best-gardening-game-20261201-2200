// gardener.js — the gardener herself: she walks to the bed you clicked,
// works it with whatever tool is in her hand, and the job answers with a
// splash, a sparkle or a puff of leaves. Clicks queue up, so a player can
// line up a morning's chores in a few quick clicks.

import { bedCenter } from './layout.js';

const WALK_SPEED = 620; // px per second: brisk, never a trudge
const WORK_SECONDS = 0.28;

export class Gardener {
  constructor() {
    this.x = 640;
    this.y = 690;
    this.tool = 'seed'; // the tool currently in hand
    this.queue = []; // pending {bed, action} jobs
    this.current = null; // job being walked to / worked
    this.workT = 0;
    this.facing = 1;
    this.bob = 0;
    this.particles = [];
    this.popups = []; // floating "+6c" style texts
  }

  busy() {
    return this.current !== null || this.queue.length > 0;
  }

  enqueue(bed, action) {
    if (this.queue.length > 5) this.queue.shift();
    this.queue.push({ bed, action });
  }

  // Effects are fired by the game when a job lands, so the model stays in
  // main.js and this file only moves, animates and sparkles.
  burst(x, y, kind, n = 10) {
    const colors = {
      water: ['#57b7e8', '#8fd4f5', '#3f9fd8'],
      sparkle: ['#ffd94d', '#fff3a0', '#ffb52e'],
      leaf: ['#57b24a', '#3f9e4d', '#8fd07a'],
      soil: ['#8a5a33', '#6e4525', '#a9713f'],
    }[kind] || ['#ffffff'];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 30 + Math.random() * 90;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - (kind === 'water' ? 60 : 30),
        life: 0.55 + Math.random() * 0.3,
        t: 0,
        color: colors[i % colors.length],
        size: 2 + Math.random() * 3,
        grav: kind === 'water' ? 260 : 120,
      });
    }
  }

  popup(x, y, text, color = '#ffd94d') {
    this.popups.push({ x, y, text, color, t: 0, life: 1.1 });
  }

  // Advance movement and work. onArrive(job) runs the model change for a
  // job the moment work finishes on its bed (or at the well).
  update(dt, onArrive) {
    this.bob += dt * (this.current ? 10 : 3);
    if (!this.current && this.queue.length) {
      this.current = this.queue.shift();
      this.workT = 0;
    }
    if (this.current) {
      const target = this.current.bed >= 0
        ? bedCenter(this.current.bed)
        : { x: 112, y: 660 };
      const ty = this.current.bed >= 0 ? target.y + 52 : target.y;
      const dx = target.x - this.x;
      const dy = ty - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        const step = Math.min(dist, WALK_SPEED * dt);
        this.x += (dx / dist) * step;
        this.y += (dy / dist) * step;
        if (dx !== 0) this.facing = dx > 0 ? 1 : -1;
      } else {
        this.workT += dt;
        if (this.workT >= WORK_SECONDS) {
          const job = this.current;
          this.current = null;
          this.workT = 0;
          onArrive(job);
        }
      }
    }
    for (const p of this.particles) {
      p.t += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.grav * dt;
    }
    this.particles = this.particles.filter((p) => p.t < p.life);
    for (const p of this.popups) {
      p.t += dt;
      p.y -= 34 * dt;
    }
    this.popups = this.popups.filter((p) => p.t < p.life);
  }

  working() {
    return this.current !== null && this.workT > 0;
  }
}
