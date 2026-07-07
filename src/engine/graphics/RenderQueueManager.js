import { RenderQueue } from "./RenderQueue.js";

export class RenderQueueManager {
  constructor() {
    this.commands = [];
    this.stats = {
      submitted: 0,
    };
  }

  clear = () => {
    this.commands = [];
    this.stats = {
      submitted: 0,
    };
  };

  getOpaqueCommands = () => {
    return this.commands.filter((command) => {
      return command.getQueue() === RenderQueue.opaque;
    });
  };

  getOverlayCommands = () => {
    return this.commands.filter((command) => {
      return command.getQueue() === RenderQueue.overlay;
    });
  };

  getStats = () => {
    return {
      submitted: this.stats.submitted,
    };
  };

  getTransparentCommands = () => {
    return this.commands.filter((command) => {
      return command.getQueue() === RenderQueue.transparent;
    });
  };

  render = (renderer) => {
    const opaqueCommands = this.sortOpaque(this.getOpaqueCommands());
    const transparentCommands = this.sortTransparent(this.getTransparentCommands());
    const overlayCommands = this.sortOverlay(this.getOverlayCommands());

    opaqueCommands.forEach((command) => {
      renderer.drawCommand(command);
    });

    transparentCommands.forEach((command) => {
      renderer.drawCommand(command);
    });

    overlayCommands.forEach((command) => {
      renderer.drawCommand(command);
    });
  };

  sortOpaque = (commands) => {
    return commands.sort((a, b) => {
      return a.distanceToCamera - b.distanceToCamera;
    });
  };

  sortOverlay = (commands) => {
    return commands;
  };

  sortTransparent = (commands) => {
    return commands.sort((a, b) => {
      return b.distanceToCamera - a.distanceToCamera;
    });
  };

  submit = (command) => {
    this.commands.push(command);
    this.stats.submitted += 1;
  };
}
