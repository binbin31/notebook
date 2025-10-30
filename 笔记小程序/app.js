App({
  onLaunch() {
    // 初始化全局事件通道
    this.eventChannel = {
      listeners: {},
      
      // 注册事件监听
      on: function(event, callback) {
        if (!this.listeners[event]) {
          this.listeners[event] = [];
        }
        this.listeners[event].push(callback);
        return callback; // 返回回调函数以便后续移除
      },
      
      // 触发事件
      emit: function(event, data) {
        if (this.listeners[event]) {
          this.listeners[event].forEach(callback => callback(data));
        }
      },
      
      // 移除事件监听
      off: function(event, callback) {
        if (this.listeners[event]) {
          this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
        }
      }
    };
  },
  
  globalData: {
    noteUpdated: false
  }
});