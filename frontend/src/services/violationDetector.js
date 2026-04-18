// Violation detection for security
class ViolationDetector {
  constructor(onViolation) {
    this.onViolation = onViolation;
    this.violations = {
      tabSwitch: 0,
      copyPaste: 0,
      rightClick: 0,
      fullscreenExit: 0,
    };

    // Bind handlers so we can remove them later
    this._onVisibilityChange = this._onVisibilityChange.bind(this);
    this._onCopy = this._onCopy.bind(this);
    this._onCut = this._onCut.bind(this);
    this._onPaste = this._onPaste.bind(this);
    this._onContextMenu = this._onContextMenu.bind(this);
    this._onFullscreenChange = this._onFullscreenChange.bind(this);
  }

  // Detect tab switch using Visibility API
  _onVisibilityChange() {
    if (document.hidden) {
      this.onViolation('tab_switch');
      this.violations.tabSwitch++;
    }
  }

  setupTabSwitchDetection() {
    document.addEventListener('visibilitychange', this._onVisibilityChange);
  }

  // Disable copy-paste
  _onCopy(e) {
    e.preventDefault();
    this.onViolation('copy_paste');
    this.violations.copyPaste++;
  }

  _onCut(e) {
    e.preventDefault();
    this.onViolation('copy_paste');
    this.violations.copyPaste++;
  }

  _onPaste(e) {
    e.preventDefault();
    this.onViolation('copy_paste');
    this.violations.copyPaste++;
  }

  setupCopyPasteDisable() {
    document.addEventListener('copy', this._onCopy);
    document.addEventListener('cut', this._onCut);
    document.addEventListener('paste', this._onPaste);
  }

  // Disable right-click
  _onContextMenu(e) {
    e.preventDefault();
    this.onViolation('right_click');
    this.violations.rightClick++;
  }

  setupRightClickDisable() {
    document.addEventListener('contextmenu', this._onContextMenu);
  }

  // Detect fullscreen exit
  _onFullscreenChange() {
    if (!document.fullscreenElement) {
      this.onViolation('fullscreen_exit');
      this.violations.fullscreenExit++;
    }
  }

  setupFullscreenDetection() {
    document.addEventListener('fullscreenchange', this._onFullscreenChange);
  }

  // Request fullscreen
  requestFullscreen() {
    const elem = document.documentElement;
    if (elem.requestFullscreen) {
      elem.requestFullscreen();
    } else if (elem.webkitRequestFullscreen) {
      elem.webkitRequestFullscreen();
    } else if (elem.mozRequestFullScreen) {
      elem.mozRequestFullScreen();
    } else if (elem.msRequestFullscreen) {
      elem.msRequestFullscreen();
    }
  }

  // Initialize all detections
  initialize() {
    this.setupTabSwitchDetection();
    this.setupCopyPasteDisable();
    this.setupRightClickDisable();
    this.setupFullscreenDetection();
  }

  // Remove all event listeners (call on component unmount)
  destroy() {
    document.removeEventListener('visibilitychange', this._onVisibilityChange);
    document.removeEventListener('copy', this._onCopy);
    document.removeEventListener('cut', this._onCut);
    document.removeEventListener('paste', this._onPaste);
    document.removeEventListener('contextmenu', this._onContextMenu);
    document.removeEventListener('fullscreenchange', this._onFullscreenChange);
  }

  // Get violation stats
  getStats() {
    return this.violations;
  }
}

export default ViolationDetector;
