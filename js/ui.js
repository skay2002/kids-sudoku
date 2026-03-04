// 儿童数独游戏 - UI交互

class KidsSudokuUI {
    constructor() {
        this.game = new KidsSudoku();
        window.uiInstance = this; // 全局引用
        
        // DOM元素
        this.boardElement = document.getElementById('game-board');
        this.shapesGrid = document.querySelector('.shapes-grid');
        this.feedbackElement = document.getElementById('feedback');
        this.levelElement = document.getElementById('level');
        this.progressElement = document.getElementById('progress');
        this.timerElement = document.getElementById('timer');
        
        // 控制按钮
        this.newGameBtn = document.getElementById('new-game-btn');
        this.hintBtn = document.getElementById('hint-btn');
        this.checkBtn = document.getElementById('check-btn');
        this.nextLevelBtn = document.getElementById('next-level-btn');
        
        // 弹窗元素
        this.victoryModal = document.getElementById('victory-modal');
        this.closeModalBtn = document.getElementById('close-modal');
        this.continueBtn = document.getElementById('continue-btn');
        this.completedLevelElement = document.getElementById('completed-level');
        this.victoryTimeElement = document.getElementById('victory-time');
        this.victoryHintsElement = document.getElementById('victory-hints');
        
        // 初始化
        this.init();
    }
    
    init() {
        console.log('🎨 UI初始化...');
        console.log('🎯 儿童数独：使用彩色形状模式（Emoji已禁用）');
        
        // 渲染游戏板
        this.renderBoard();
        
        // 渲染图形选择器
        this.renderShapeSelector();
        
        // 设置事件监听器
        this.setupEventListeners();
        
        // 更新UI
        this.updateGameUI();
        
        // 显示欢迎消息
        this.showFeedback('欢迎来到儿童数独乐园！选择图形开始游戏吧！', '👋');
        
        console.log('✅ UI初始化完成');
    }
    
    renderBoard() {
        console.log('渲染游戏板...');
        this.boardElement.innerHTML = '';
        
        const { board, fixedCells } = this.game.getGameState();
        
        for (let row = 0; row < this.game.size; row++) {
            for (let col = 0; col < this.game.size; col++) {
                const cellValue = board[row][col];
                const isFixed = fixedCells.some(cell => cell.row === row && cell.col === col);
                
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                if (isFixed) {
                    cell.classList.add('fixed');
                }
                
                if (cellValue) {
                    // 检查是否是Emoji字符串
                    if (typeof cellValue === 'string' && cellValue.match(/[\u{1F300}-\u{1F9FF}]/u)) {
                        cell.textContent = cellValue;
                    } else if (typeof cellValue === 'object' && cellValue.emoji) {
                        // 如果是图形对象，使用适当的显示方式
                        if (this.game.supportsEmoji) {
                            cell.textContent = cellValue.emoji;
                        } else {
                            cell.innerHTML = this.game.createShapeElement(cellValue);
                        }
                    } else {
                        cell.textContent = cellValue;
                    }
                } else {
                    cell.classList.add('empty');
                }
                
                // 添加点击事件
                cell.addEventListener('click', () => this.handleCellClick(row, col));
                
                // 添加触摸事件（移动设备）
                cell.addEventListener('touchstart', (e) => {
                    e.preventDefault();
                    this.handleCellClick(row, col);
                }, { passive: false });
                
                // 添加拖动事件
                cell.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    cell.classList.add('drag-over');
                });
                
                cell.addEventListener('dragleave', () => {
                    cell.classList.remove('drag-over');
                });
                
                cell.addEventListener('drop', (e) => {
                    e.preventDefault();
                    cell.classList.remove('drag-over');
                    
                    const shape = e.dataTransfer.getData('text/plain');
                    if (shape) {
                        this.handleShapeDrop(row, col, shape);
                    }
                });
                
                this.boardElement.appendChild(cell);
            }
        }
        
        console.log(`渲染了 ${this.game.size * this.game.size} 个单元格`);
    }
    
    renderShapeSelector() {
        console.log('渲染图形选择器...');
        this.shapesGrid.innerHTML = '';
        
        const shapeObjects = this.game.getLevelShapeObjects();
        
        shapeObjects.forEach((shapeObj, index) => {
            const shapeBtn = document.createElement('div');
            shapeBtn.className = 'shape-btn';
            shapeBtn.dataset.shape = shapeObj.emoji;
            shapeBtn.dataset.text = shapeObj.text;
            shapeBtn.dataset.color = shapeObj.color;
            
            // 根据Emoji支持情况设置内容
            if (this.game.supportsEmoji) {
                shapeBtn.textContent = shapeObj.emoji;
            } else {
                shapeBtn.innerHTML = this.game.createShapeElement(shapeObj);
            }
            
            shapeBtn.draggable = true;
            
            // 添加点击事件
            shapeBtn.addEventListener('click', () => this.handleShapeClick(shape));
            
            // 添加触摸事件
            shapeBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.handleShapeClick(shape);
            }, { passive: false });
            
            // 添加拖动事件
            shapeBtn.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', shape);
                shapeBtn.classList.add('dragging');
                this.showFeedback(`拖动 ${shape} 到游戏板上`, '👆');
            });
            
            shapeBtn.addEventListener('dragend', () => {
                shapeBtn.classList.remove('dragging');
            });
            
            this.shapesGrid.appendChild(shapeBtn);
        });
        
        console.log(`渲染了 ${shapes.length} 个图形按钮`);
    }
    
    setupEventListeners() {
        console.log('设置事件监听器...');
        
        // 新游戏按钮
        this.newGameBtn.addEventListener('click', () => {
            console.log('新游戏按钮点击');
            this.game.resetGame();
            this.renderBoard();
            this.updateGameUI();
            this.showFeedback('新游戏开始啦！加油！', '🚀');
        });
        
        // 提示按钮
        this.hintBtn.addEventListener('click', () => {
            console.log('提示按钮点击');
            const hint = this.game.getHint();
            
            if (hint) {
                const { row, col, shape } = hint;
                
                // 高亮提示的单元格
                const cells = document.querySelectorAll('.cell');
                cells.forEach(cell => cell.classList.remove('hint'));
                
                const targetCell = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
                if (targetCell) {
                    targetCell.classList.add('hint');
                    setTimeout(() => targetCell.classList.remove('hint'), 2000);
                }
                
                this.showFeedback(`试试在 (${row + 1}, ${col + 1}) 放置 ${shape}`, '💡');
                
                // 自动选中对应的图形
                this.selectShape(shape);
            } else {
                this.showFeedback('没有需要提示的地方了！', '🎯');
            }
        });
        
        // 检查按钮
        this.checkBtn.addEventListener('click', () => {
            console.log('检查按钮点击');
            const errors = this.game.checkBoard();
            
            if (errors.length === 0) {
                this.showFeedback('太棒了！所有图形都放对了！', '✅');
                
                // 检查是否完成
                if (this.game.checkCompletion()) {
                    this.showVictoryModal();
                }
            } else {
                this.showFeedback(`有 ${errors.length} 个地方需要检查哦`, '🔍');
                
                // 高亮错误单元格
                const cells = document.querySelectorAll('.cell');
                cells.forEach(cell => {
                    cell.classList.remove('incorrect');
                });
                
                errors.forEach(({ row, col }) => {
                    const cell = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
                    if (cell) {
                        cell.classList.add('incorrect');
                        setTimeout(() => cell.classList.remove('incorrect'), 3000);
                    }
                });
            }
        });
        
        // 下一关按钮
        this.nextLevelBtn.addEventListener('click', () => {
            console.log('下一关按钮点击');
            this.game.nextLevel();
            this.renderBoard();
            this.renderShapeSelector();
            this.updateGameUI();
            this.hideVictoryModal();
            this.showFeedback(`第 ${this.game.currentLevel} 关开始！`, '🎮');
        });
        
        // 弹窗关闭按钮
        this.closeModalBtn.addEventListener('click', () => {
            this.hideVictoryModal();
        });
        
        // 继续按钮
        this.continueBtn.addEventListener('click', () => {
            if (this.game.currentLevel < this.game.maxLevels) {
                this.game.nextLevel();
                this.renderBoard();
                this.renderShapeSelector();
                this.updateGameUI();
                this.hideVictoryModal();
                this.showFeedback(`第 ${this.game.currentLevel} 关开始！`, '🎮');
            } else {
                this.showFeedback('恭喜你完成了所有关卡！', '🏆');
                this.hideVictoryModal();
            }
        });
        
        // 点击弹窗外部关闭
        this.victoryModal.addEventListener('click', (e) => {
            if (e.target === this.victoryModal) {
                this.hideVictoryModal();
            }
        });
        
        console.log('✅ 事件监听器设置完成');
    }
    
    handleCellClick(row, col) {
        console.log(`单元格点击: (${row}, ${col})`);
        
        const selectedShape = this.game.getSelectedShape();
        if (selectedShape) {
            // 如果有选中的图形，尝试放置
            const placed = this.game.placeShape(row, col, selectedShape);
            
            if (placed) {
                // 更新单元格显示
                const cell = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
                if (cell) {
                    cell.textContent = selectedShape;
                    cell.classList.remove('empty');
                    
                    // 添加放置动画
                    cell.classList.add('placed');
                    setTimeout(() => cell.classList.remove('placed'), 500);
                }
                
                this.showFeedback(`在 (${row + 1}, ${col + 1}) 放置了 ${selectedShape}`, '👍');
                this.updateGameUI();
                
                // 检查是否完成
                if (this.game.checkCompletion()) {
                    this.showVictoryModal();
                }
            } else {
                this.showFeedback('这里不能放这个图形哦', '❌');
            }
        } else {
            // 如果没有选中的图形，选中这个单元格
            const gameState = this.game.getGameState();
            const cellValue = gameState.board[row][col];
            const isFixed = gameState.fixedCells.some(cell => cell.row === row && cell.col === col);
            
            if (!isFixed && cellValue) {
                // 如果不是固定单元格且有值，可以移除
                const removed = this.game.removeShape(row, col);
                if (removed) {
                    const cell = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
                    if (cell) {
                        cell.textContent = '';
                        cell.classList.add('empty');
                    }
                    this.showFeedback(`移除了 (${row + 1}, ${col + 1}) 的图形`, '🗑️');
                    this.updateGameUI();
                }
            } else if (!isFixed) {
                // 如果不是固定单元格且为空，提示选择图形
                this.showFeedback('请先选择一个图形', '👉');
            }
        }
        
        // 更新单元格选中状态
        this.updateCellSelection(row, col);
    }
    
    handleShapeClick(shape) {
        console.log(`图形点击: ${shape}`);
        this.selectShape(shape);
        
        // 获取图形对象以显示正确的名称
        const shapeObj = this.game.getShapeByEmoji(shape);
        const displayName = shapeObj ? shapeObj.text : shape;
        this.showFeedback(`选中了 ${displayName}，点击格子放置`, '👆');
    }
    
    handleShapeDrop(row, col, shape) {
        console.log(`图形拖动: ${shape} -> (${row}, ${col})`);
        
        // 先选中图形
        this.selectShape(shape);
        
        // 然后尝试放置
        const placed = this.game.placeShape(row, col, shape);
        
        if (placed) {
            // 更新单元格显示
            const cell = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
            if (cell) {
                cell.textContent = shape;
                cell.classList.remove('empty');
                
                // 添加放置动画
                cell.classList.add('placed');
                setTimeout(() => cell.classList.remove('placed'), 500);
            }
            
            this.showFeedback(`在 (${row + 1}, ${col + 1}) 放置了 ${shape}`, '👍');
            this.updateGameUI();
            
            // 检查是否完成
            if (this.game.checkCompletion()) {
                this.showVictoryModal();
            }
        } else {
            this.showFeedback('这里不能放这个图形哦', '❌');
        }
    }
    
    selectShape(shape) {
        // 更新游戏状态
        this.game.setSelectedShape(shape);
        
        // 更新图形按钮选中状态
        const shapeButtons = document.querySelectorAll('.shape-btn');
        shapeButtons.forEach(btn => {
            if (btn.dataset.shape === shape) {
                btn.classList.add('selected');
            } else {
                btn.classList.remove('selected');
            }
        });
        
        // 更新单元格选中状态
        const selectedCell = this.game.getSelectedCell();
        if (selectedCell) {
            this.updateCellSelection(selectedCell.row, selectedCell.col);
        }
    }
    
    updateCellSelection(row, col) {
        // 更新游戏状态
        this.game.setSelectedCell(row, col);
        
        // 更新单元格选中状态
        const cells = document.querySelectorAll('.cell');
        cells.forEach(cell => {
            const cellRow = parseInt(cell.dataset.row);
            const cellCol = parseInt(cell.dataset.col);
            
            if (cellRow === row && cellCol === col) {
                cell.classList.add('selected');
            } else {
                cell.classList.remove('selected');
            }
        });
    }
    
    showFeedback(message, icon = '💬') {
        console.log(`反馈: ${message}`);
        
        const feedbackContent = this.feedbackElement.querySelector('.feedback-content');
        const feedbackIcon = this.feedbackElement.querySelector('.feedback-icon');
        const feedbackText = this.feedbackElement.querySelector('.feedback-text');
        
        if (feedbackIcon && feedbackText) {
            feedbackIcon.textContent = icon;
            feedbackText.textContent = message;
            
            // 添加显示动画
            this.feedbackElement.style.display = 'block';
            setTimeout(() => {
                this.feedbackElement.style.opacity = '1';
                this.feedbackElement.style.transform = 'translateY(0)';
            }, 10);
        }
    }
    
    updateGameUI() {
        // 更新关卡显示
        if (this.levelElement) {
            this.levelElement.textContent = this.game.currentLevel;
        }
        
        // 更新进度显示
        if (this.progressElement) {
            const progress = this.game.getProgress();
            this.progressElement.textContent = `${progress}%`;
            
            // 更新进度条颜色
            if (progress === 100) {
                this.progressElement.style.color = '#4CAF50';
            } else {
                this.progressElement.style.color = '#FF4081';
            }
        }
        
        // 更新下一关按钮显示
        if (this.nextLevelBtn) {
            if (this.game.isCompleted) {
                this.nextLevelBtn.style.display = 'flex';
            } else {
                this.nextLevelBtn.style.display = 'none';
            }
        }
    }
    
    updateTimer(timeString) {
        if (this.timerElement) {
            this.timerElement.textContent = timeString;
        }
    }
    
    showVictoryModal() {
        console.log('显示胜利弹窗');
        
        // 更新弹窗内容
        if (this.completedLevelElement) {
            this.completedLevelElement.textContent = this.game.currentLevel;
        }
        
        if (this.victoryTimeElement) {
            this.victoryTimeElement.textContent = this.game.getFormattedTime();
        }
        
        if (this.victoryHintsElement) {
            this.victoryHintsElement.textContent = this.game.hintCount;
        }
        
        // 显示弹窗
        this.victoryModal.style.display = 'flex';
        
        // 添加显示动画
        setTimeout(() => {
            this.victoryModal.style.opacity = '1';
        }, 10);
    }
    
    hideVictoryModal() {
        console.log('隐藏胜利弹窗');
        
        // 隐藏弹窗
        this.victoryModal.style.opacity = '0';
        
        setTimeout(() => {
            this.victoryModal.style.display = 'none';
        }, 300);
    }
    
    // 公开方法供游戏逻辑调用
    updateGameUI() {
        this.updateGameUI();
    }
    
    showVictoryModal() {
        this.showVictoryModal();
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 确保主内容已显示
    const mainContent = document.getElementById('main-content');
    if (mainContent && mainContent.style.display !== 'none') {
        console.log('DOM已加载，初始化游戏UI...');
        new KidsSudokuUI();
    }
});

// 全局导出
window.KidsSudokuUI = KidsSudokuUI;