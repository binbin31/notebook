Page({
  data: {
    showModal: false,
    savedContent: '',
    firstLineContent: '',
    editingContent: '',
    originalContent: ''
  },
  
  getFirstLine: function(content) {
    if (!content) return '';
    const firstLine = content.split('\n')[0];
    return firstLine.length > 20 ? firstLine.substring(0, 20) + '...' : firstLine;
  },
  
  openModal: function() {
    this.setData({
      showModal: true,
      editingContent: this.data.savedContent,
      originalContent: this.data.savedContent
    });
  },
  
  handleInput: function(e) {
    this.setData({
      editingContent: e.detail.value
    });
  },
  
  // 新增：返回按钮功能
  onBackTap: function() {
    if (this.data.editingContent !== this.data.originalContent) {
      wx.showModal({
        title: '提示',
        content: '内容已修改，是否保存？',
        cancelText: '不保存',
        confirmText: '保存',
        success: (res) => {
          if (res.confirm) {
            this.confirmEdit(); // 用户点击保存
          } else {
            this.cancelEdit(); // 用户点击不保存
          }
        }
      });
    } else {
      this.cancelEdit(); // 内容无修改直接返回
    }
  },
  
  confirmEdit: function() {
    const newContent = this.data.editingContent;
    this.setData({
      savedContent: newContent,
      firstLineContent: this.getFirstLine(newContent),
      showModal: false
    });
    wx.showToast({
      title: '保存成功',
      icon: 'success'
    });
  },
  
  cancelEdit: function() {
    this.setData({
      editingContent: this.data.originalContent,
      showModal: false
    });
  },
  
  onLoad: function() {
    if (this.data.savedContent) {
      this.setData({
        firstLineContent: this.getFirstLine(this.data.savedContent)
      });
    }
  }
});