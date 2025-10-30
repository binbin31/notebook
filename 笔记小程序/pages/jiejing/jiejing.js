Page({
  data: {
    blocks: [],
    recentBlocks: [],
    showModal: false,
    editingContent: '',
    originalContent: '',
    currentNoteId: null
  },

  onLoad() {
    const app = getApp();
    this.loadNotes();
    
    // 监听全局笔记更新事件
    this.noteUpdateListener = app.eventChannel.on('noteUpdated', () => {
      this.loadNotes();
    });
  },

  onShow() {
    this.loadNotes(); // 确保每次页面显示时刷新数据
  },

  onUnload() {
    // 页面卸载时移除监听器
    const app = getApp();
    if (this.noteUpdateListener && app.eventChannel) {
      app.eventChannel.off('noteUpdated', this.noteUpdateListener);
    }
  },

  loadNotes() {
    const notes = wx.getStorageSync('notes') || [];
    // 按编辑时间倒序排序，取前10条
    const recentBlocks = notes.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10);
    this.setData({ blocks: notes, recentBlocks });
  },

  openNote(e) {
    const id = e.currentTarget.dataset.id;
    const note = this.data.blocks.find(item => item.id === id);
    
    if (note) {
      this.setData({
        showModal: true,
        editingContent: note.content,
        originalContent: note.content,
        currentNoteId: id
      });
    }
  },

  confirmEdit() {
    const notes = [...this.data.blocks];
    const index = notes.findIndex(item => item.id === this.data.currentNoteId);
    
    if (index >= 0) {
      // 更新现有笔记
      notes[index].content = this.data.editingContent;
      notes[index].title = this.getFirstLine(this.data.editingContent) || '无标题';
      notes[index].date = this.formatDateTime(new Date()); // 更新编辑时间
    }
    
    this.setData({ blocks: notes, showModal: false });
    this.saveToStorage();
    
    // 通知全局笔记已更新
    const app = getApp();
    app.eventChannel.emit('noteUpdated');
    
    wx.showToast({ title: '保存成功', icon: 'success' });
  },

  handleInput(e) {
    this.setData({ editingContent: e.detail.value });
  },

  // 修改返回逻辑，与首页一致
  onBackTap() {
    if (this.data.editingContent !== this.data.originalContent) {
      wx.showModal({
        title: '提示',
        content: '内容已修改，是否保存？',
        cancelText: '不保存',
        confirmText: '保存',
        success: (res) => {
          if (res.confirm) {
            this.confirmEdit();
          } else {
            // 不保存直接关闭弹窗
            this.setData({ showModal: false });
          }
        }
      });
    } else {
      // 内容未修改直接关闭弹窗
      this.setData({ showModal: false });
    }
  },

  cancelEdit() {
    this.setData({ showModal: false });
  },

  formatDateTime(date) {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  },

  saveToStorage() {
    wx.setStorageSync('notes', this.data.blocks);
  },

  getFirstLine(content) {
    if (!content) return '';
    const firstLine = content.split('\n')[0];
    return firstLine.length > 20 ? firstLine.substring(0, 20) + '...' : firstLine;
  }
});