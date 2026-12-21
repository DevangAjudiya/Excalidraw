import { getExistingShapes, Shape } from "./http";

export type Tool =
  | "pan"
  | "pencil"
  | "rect"
  | "circle"
  | "line"
  | "arrow"
  | "eraser";

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private existingShapes: Shape[] = [];
  private roomId: string;
  private clicked = false;
  private startX = 0;
  private startY = 0;
  private lastPanX = 0;
  private lastPanY = 0;
  private currentPencilPoints: { x: number; y: number }[] = [];

  private selectedTool: Tool = "pencil";
  private strokeColor = "#ffffff";
  private strokeWidth = 2.5;

  private panX = 0;
  private panY = 0;
  private scale = 1;
  private onZoomChange?: (zoom: number) => void;

  socket: WebSocket;

  constructor(
    canvas: HTMLCanvasElement,
    roomId: string,
    socket: WebSocket,
    onZoomChange?: (zoom: number) => void
  ) {
    this.canvas = canvas;
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Could not get 2D context");
    }
    this.ctx = context;
    this.roomId = roomId;
    this.socket = socket;
    this.onZoomChange = onZoomChange;

    this.init();
    this.initHandlers();
    this.initPointerHandlers();
  }

  destroy() {
    this.canvas.removeEventListener("pointerdown", this.pointerDownHandler);
    this.canvas.removeEventListener("pointermove", this.pointerMoveHandler);
    this.canvas.removeEventListener("pointerup", this.pointerUpHandler);
    this.canvas.removeEventListener("wheel", this.wheelHandler);
  }

  setTool(tool: Tool) {
    this.selectedTool = tool;
  }

  setColor(color: string) {
    this.strokeColor = color;
  }

  setStrokeWidth(width: number) {
    this.strokeWidth = width;
  }

  setZoom(nextScale: number) {
    const clamped = Math.min(4, Math.max(0.25, nextScale));
    this.scale = clamped;
    this.onZoomChange?.(Math.round(clamped * 100));
    this.clearCanvas();
  }

  zoomIn() {
    this.setZoom(this.scale + 0.15);
  }

  zoomOut() {
    this.setZoom(this.scale - 0.15);
  }

  resetView() {
    this.panX = 0;
    this.panY = 0;
    this.setZoom(1);
  }

  undo() {
    const last = this.existingShapes.pop();
    if (last?.id && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(
        JSON.stringify({
          type: "chat",
          message: JSON.stringify({ action: "erase", targetId: last.id }),
          roomId: this.roomId,
        })
      );
    }
    this.clearCanvas();
  }

  exportPng() {
    const link = document.createElement("a");
    link.download = `sketchflow-${this.roomId.slice(0, 8)}.png`;
    link.href = this.canvas.toDataURL("image/png");
    link.click();
  }

  resize(width: number, height: number) {
    this.canvas.width = width;
    this.canvas.height = height;
    this.clearCanvas();
  }

  async init() {
    this.existingShapes = await getExistingShapes(this.roomId);
    this.clearCanvas();
  }

  initHandlers() {
    this.socket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        if (message.type === "chat") {
          const parsed = JSON.parse(message.message);
          if (parsed?.action === "erase" && parsed?.targetId) {
            const before = this.existingShapes.length;
            this.existingShapes = this.existingShapes.filter(
              (s) => s.id !== parsed.targetId
            );
            if (this.existingShapes.length !== before) {
              this.clearCanvas();
            }
            return;
          }
          if (parsed?.shape) {
            const incoming = parsed.shape as Shape;
            if (
              incoming.id &&
              this.existingShapes.some((s) => s.id === incoming.id)
            ) {
              return;
            }
            this.existingShapes.push(incoming);
            this.clearCanvas();
          }
        }
      } catch {
        // Ignore malformed messages
      }
    };
  }

  private toWorld(clientX: number, clientY: number) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - this.panX) / this.scale,
      y: (clientY - rect.top - this.panY) / this.scale,
    };
  }

  clearCanvas() {
    const { width, height } = this.canvas;
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.clearRect(0, 0, width, height);
    this.ctx.fillStyle = "#09090b";
    this.ctx.fillRect(0, 0, width, height);

    // Subtle dot grid in world space
    this.ctx.save();
    this.ctx.translate(this.panX, this.panY);
    this.ctx.scale(this.scale, this.scale);

    for (const shape of this.existingShapes) {
      this.drawShape(shape);
    }

    this.ctx.restore();
  }

  private drawShape(shape: Shape) {
    const color = shape.color || "#ffffff";
    const lineWidth = shape.strokeWidth || 2.5;
    this.ctx.strokeStyle = color;
    this.ctx.fillStyle = color;
    this.ctx.lineWidth = lineWidth;
    this.ctx.lineCap = "round";
    this.ctx.lineJoin = "round";

    if (shape.type === "rect") {
      this.ctx.strokeRect(shape.x, shape.y, shape.width, shape.height);
    } else if (shape.type === "circle") {
      const rx = Math.abs(shape.radiusX ?? shape.radius ?? 0);
      const ry = Math.abs(shape.radiusY ?? shape.radius ?? 0);
      this.ctx.beginPath();
      this.ctx.ellipse(shape.centerX, shape.centerY, rx, ry, 0, 0, Math.PI * 2);
      this.ctx.stroke();
    } else if (shape.type === "line") {
      this.ctx.beginPath();
      this.ctx.moveTo(shape.startX, shape.startY);
      this.ctx.lineTo(shape.endX, shape.endY);
      this.ctx.stroke();
    } else if (shape.type === "arrow") {
      this.drawArrow(shape.startX, shape.startY, shape.endX, shape.endY, lineWidth);
    } else if (shape.type === "pencil" && shape.points?.length > 1) {
      this.ctx.beginPath();
      this.ctx.moveTo(shape.points[0].x, shape.points[0].y);
      for (let i = 1; i < shape.points.length; i++) {
        this.ctx.lineTo(shape.points[i].x, shape.points[i].y);
      }
      this.ctx.stroke();
    }
  }

  private drawArrow(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    lineWidth: number
  ) {
    const headLen = Math.max(10, lineWidth * 4);
    const angle = Math.atan2(y2 - y1, x2 - x1);

    this.ctx.beginPath();
    this.ctx.moveTo(x1, y1);
    this.ctx.lineTo(x2, y2);
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.moveTo(x2, y2);
    this.ctx.lineTo(
      x2 - headLen * Math.cos(angle - Math.PI / 6),
      y2 - headLen * Math.sin(angle - Math.PI / 6)
    );
    this.ctx.moveTo(x2, y2);
    this.ctx.lineTo(
      x2 - headLen * Math.cos(angle + Math.PI / 6),
      y2 - headLen * Math.sin(angle + Math.PI / 6)
    );
    this.ctx.stroke();
  }

  private eraseAt(wx: number, wy: number) {
    const threshold = 14 / this.scale;
    const targetIdx = this.existingShapes.findIndex((s) =>
      this.isPointNearShape(wx, wy, s, threshold)
    );
    if (targetIdx === -1) return;

    const [removed] = this.existingShapes.splice(targetIdx, 1);
    this.clearCanvas();

    if (removed?.id && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(
        JSON.stringify({
          type: "chat",
          message: JSON.stringify({ action: "erase", targetId: removed.id }),
          roomId: this.roomId,
        })
      );
    }
  }

  private isPointNearShape(
    px: number,
    py: number,
    shape: Shape,
    t: number
  ): boolean {
    if (shape.type === "rect") {
      const minX = Math.min(shape.x, shape.x + shape.width) - t;
      const maxX = Math.max(shape.x, shape.x + shape.width) + t;
      const minY = Math.min(shape.y, shape.y + shape.height) - t;
      const maxY = Math.max(shape.y, shape.y + shape.height) + t;
      return px >= minX && px <= maxX && py >= minY && py <= maxY;
    }
    if (shape.type === "circle") {
      const rx = Math.abs(shape.radiusX ?? shape.radius ?? 0) + t;
      const ry = Math.abs(shape.radiusY ?? shape.radius ?? 0) + t;
      if (rx === 0 || ry === 0) return false;
      const dx = (px - shape.centerX) / rx;
      const dy = (py - shape.centerY) / ry;
      return dx * dx + dy * dy <= 1;
    }
    if (shape.type === "line" || shape.type === "arrow") {
      return (
        this.distToSegment(
          px,
          py,
          shape.startX,
          shape.startY,
          shape.endX,
          shape.endY
        ) <= t
      );
    }
    if (shape.type === "pencil") {
      return shape.points.some(
        (pt) => Math.hypot(px - pt.x, py - pt.y) <= t
      );
    }
    return false;
  }

  private distToSegment(
    px: number,
    py: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    const param = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + param * dx), py - (y1 + param * dy));
  }

  pointerDownHandler = (e: PointerEvent) => {
    this.clicked = true;
    this.canvas.setPointerCapture(e.pointerId);

    if (this.selectedTool === "pan" || e.button === 1) {
      this.lastPanX = e.clientX;
      this.lastPanY = e.clientY;
      return;
    }

    const { x, y } = this.toWorld(e.clientX, e.clientY);
    this.startX = x;
    this.startY = y;

    if (this.selectedTool === "pencil") {
      this.currentPencilPoints = [{ x, y }];
    } else if (this.selectedTool === "eraser") {
      this.eraseAt(x, y);
    }
  };

  pointerMoveHandler = (e: PointerEvent) => {
    if (!this.clicked) return;

    if (this.selectedTool === "pan" || e.buttons === 4) {
      this.panX += e.clientX - this.lastPanX;
      this.panY += e.clientY - this.lastPanY;
      this.lastPanX = e.clientX;
      this.lastPanY = e.clientY;
      this.clearCanvas();
      return;
    }

    const { x, y } = this.toWorld(e.clientX, e.clientY);

    if (this.selectedTool === "eraser") {
      this.eraseAt(x, y);
      return;
    }

    if (this.selectedTool === "pencil") {
      this.currentPencilPoints.push({ x, y });
    }

    this.clearCanvas();
    this.ctx.save();
    this.ctx.translate(this.panX, this.panY);
    this.ctx.scale(this.scale, this.scale);

    const preview = this.buildShape(x, y);
    if (preview) {
      this.drawShape(preview);
    }

    this.ctx.restore();
  };

  pointerUpHandler = (e: PointerEvent) => {
    if (!this.clicked) return;
    this.clicked = false;
    if (this.canvas.hasPointerCapture(e.pointerId)) {
      this.canvas.releasePointerCapture(e.pointerId);
    }

    if (
      this.selectedTool === "pan" ||
      this.selectedTool === "eraser" ||
      e.button === 1
    ) {
      return;
    }

    const { x, y } = this.toWorld(e.clientX, e.clientY);
    const shape = this.buildShape(x, y);
    this.currentPencilPoints = [];

    if (!shape) return;

    shape.id =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

    this.existingShapes.push(shape);
    this.clearCanvas();

    if (this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(
        JSON.stringify({
          type: "chat",
          message: JSON.stringify({ shape }),
          roomId: this.roomId,
        })
      );
    }
  };

  wheelHandler = (e: WheelEvent) => {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) {
      const delta = e.deltaY > 0 ? -0.08 : 0.08;
      this.setZoom(this.scale + delta);
    } else {
      this.panX -= e.deltaX;
      this.panY -= e.deltaY;
      this.clearCanvas();
    }
  };

  private buildShape(endX: number, endY: number): Shape | null {
    const base = {
      color: this.strokeColor,
      strokeWidth: this.strokeWidth,
    };

    if (this.selectedTool === "rect") {
      const width = endX - this.startX;
      const height = endY - this.startY;
      if (Math.abs(width) < 2 && Math.abs(height) < 2) return null;
      return {
        ...base,
        type: "rect",
        x: this.startX,
        y: this.startY,
        width,
        height,
      };
    }

    if (this.selectedTool === "circle") {
      const radiusX = Math.abs(endX - this.startX) / 2;
      const radiusY = Math.abs(endY - this.startY) / 2;
      if (radiusX < 2 && radiusY < 2) return null;
      return {
        ...base,
        type: "circle",
        centerX: (this.startX + endX) / 2,
        centerY: (this.startY + endY) / 2,
        radiusX,
        radiusY,
      };
    }

    if (this.selectedTool === "line") {
      if (Math.hypot(endX - this.startX, endY - this.startY) < 2) return null;
      return {
        ...base,
        type: "line",
        startX: this.startX,
        startY: this.startY,
        endX,
        endY,
      };
    }

    if (this.selectedTool === "arrow") {
      if (Math.hypot(endX - this.startX, endY - this.startY) < 2) return null;
      return {
        ...base,
        type: "arrow",
        startX: this.startX,
        startY: this.startY,
        endX,
        endY,
      };
    }

    if (this.selectedTool === "pencil") {
      if (this.currentPencilPoints.length < 2) return null;
      return {
        ...base,
        type: "pencil",
        points: [...this.currentPencilPoints],
      };
    }

    return null;
  }

  initPointerHandlers() {
    this.canvas.addEventListener("pointerdown", this.pointerDownHandler);
    this.canvas.addEventListener("pointermove", this.pointerMoveHandler);
    this.canvas.addEventListener("pointerup", this.pointerUpHandler);
    this.canvas.addEventListener("wheel", this.wheelHandler, { passive: false });
  }
}
