Page({
  data: {
    blocks: [],
    showModal: false,
    editingContent: '',
    originalContent: '',
    currentNoteId: null,
    showActionMenu: false,
    currentActionNoteId: null,
    showWelcome: true,
    showRenameModal: false,
    newTitle: ''
  },

  onLoad() {
    this.loadNotes();
  },

  loadNotes() {
    const notes = wx.getStorageSync('notes') || [];
    this.setData({ blocks: notes });
  },

  hideWelcome() {
    this.setData({ showWelcome: false });
  },

  addBlock() {
    const now = new Date();
    const newBlock = {
      id: Date.now(),
      title: '无标题',
      content: '',
      date: this.formatDateTime(now)
    };
    this.setData({ blocks: [...this.data.blocks, newBlock] });
    this.saveToStorage();
  },

  openNote(e) {
    if (this.data.showActionMenu) return;
    
    const id = e.currentTarget.dataset.id;
    const note = this.data.blocks.find(item => item.id === id) || {
      id, title: '无标题', content: '', date: this.formatDateTime(new Date())
    };
    
    this.setData({
      showModal: true,
      editingContent: note.content,
      originalContent: note.content,
      currentNoteId: id
    });
  },

  onMoreTap(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({ showActionMenu: true, currentActionNoteId: id });
    e.stopPropagation();
  },

  closeActionMenu() {
    this.setData({ showActionMenu: false });
  },

  onMove() {
    wx.showToast({ title: '移动功能开发中', icon: 'none' });
    this.closeActionMenu();
  },

  onDelete() {
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个笔记吗？',
      success: (res) => {
        if (res.confirm) {
          const notes = this.data.blocks.filter(
            item => item.id !== this.data.currentActionNoteId
          );
          this.setData({ blocks: notes });
          this.saveToStorage();
          wx.showToast({ title: '删除成功', icon: 'success' });
        }
        this.closeActionMenu();
      }
    });
  },

  handleInput(e) {
    this.setData({ editingContent: e.detail.value });
  },

  onBackTap() {
    if (this.data.editingContent !== this.data.originalContent) {
      wx.showModal({
        title: '提示',
        content: '内容已修改，是否保存？',
        cancelText: '不保存',
        confirmText: '保存',
        success: (res) => {
          if (res.confirm) this.confirmEdit();
          else this.cancelEdit();
        }
      });
    } else {
      this.cancelEdit();
    }
  },

  confirmEdit() {
    const notes = [...this.data.blocks];
    const index = notes.findIndex(item => item.id === this.data.currentNoteId);
    const title = this.getFirstLine(this.data.editingContent) || '无标题';
    
    if (index >= 0) {
      notes[index].content = this.data.editingContent;
      notes[index].title = title;
      notes[index].date = this.formatDateTime(new Date()); // 更新编辑时间
    } else {
      notes.push({
        id: this.data.currentNoteId,
        title,
        content: this.data.editingContent,
        date: this.formatDateTime(new Date())
      });
    }
    
    this.setData({ blocks: notes, showModal: false });
    this.saveToStorage();
    
    // 通知全局笔记已更新
    const app = getApp();
    app.eventChannel.emit('noteUpdated');
    
    wx.showToast({ title: '保存成功', icon: 'success' });
  },

  cancelEdit() {
    this.setData({ showModal: false });
  },

  getFirstLine(content) {
    if (!content) return '';
    const firstLine = content.split('\n')[0];
    return firstLine.length > 20 ? firstLine.substring(0, 20) + '...' : firstLine;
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

  onRename() {
    const note = this.data.blocks.find(item => item.id === this.data.currentActionNoteId);
    this.setData({
      showRenameModal: true,
      newTitle: note.title
    });
    this.closeActionMenu();
  },

  handleRenameInput(e) {
    this.setData({ newTitle: e.detail.value });
  },

  confirmRename() {
    const notes = [...this.data.blocks];
    const index = notes.findIndex(item => item.id === this.data.currentActionNoteId);
    
    if (index >= 0) {
      notes[index].title = this.data.newTitle;
      notes[index].date = this.formatDateTime(new Date()); // 更新时间戳
      this.setData({ 
        blocks: notes,
        showRenameModal: false 
      });
      this.saveToStorage();
      
      // 通知全局笔记已更新
      const app = getApp();
      app.eventChannel.emit('noteUpdated');
      
      wx.showToast({ title: '重命名成功', icon: 'success' });
    }
  },

  cancelRename() {
    this.setData({ showRenameModal: false });
  }
});