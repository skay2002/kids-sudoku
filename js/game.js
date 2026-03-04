// 儿童数独游戏 - 核心逻辑

class KidsSudoku {
    constructor() {
        // 游戏配置
        this.size = 4; // 4x4数独
        
        // 图形定义：Emoji + 备用文本
        this.shapes = [
            { emoji: '🐰', text: '兔', color: '#FF6B9D', shape: 'circle' },
            { emoji: '🐱', text: '猫', color: '#FFB347', shape: 'square' },
            { emoji: '🐶', text: '狗', color: '#4ECDC4', shape: 'triangle' },
            { emoji: '🐼', text: '熊', color: '#95E1D3', shape: 'diamond' },
            { emoji: '🐯', text: '虎', color: '#FF9671', shape: 'star' },
            { emoji: '🐸', text: '蛙', color: '#00C9A7', shape: 'hexagon' },
            { emoji: '🐷', text: '猪', color: '#FF8066', shape: 'heart' },
            { emoji: '🐥', text: '鸡', color: '#FFD166', shape: 'pentagon' }
        ];
        
        // 根据用户要求，默认不使用Emoji，使用图形回退方案
        this.supportsEmoji = false; // 强制禁用Emoji，使用图形回退
        console.log('🎨 儿童数独：默认使用彩色形状（已禁用Emoji）');
        
        this.currentLevel = 1;
        this.maxLevels = 5;
        
        // 游戏状态
        this.board = []; // 当前游戏板
        this.solution = []; // 解决方案
        this.fixedCells = []; // 固定单元格位置
        this.selectedShape = null; // 当前选中的图形
        this.selectedCell = null; // 当前选中的单元格
        this.startTime = null;
        this.timerInterval = null;
        this.elapsedTime = 0;
        this.hintCount = 0;
        this.isPlaying = false;
        this.isCompleted = false;
        
        // 难度配置（每关隐藏的单元格数量）
        this.levelDifficulty = {
            1: 4,  // 第1关：隐藏4个
            2: 6,  // 第2关：隐藏6个
            3: 8,  // 第3关：隐藏8个
            4: 10, // 第4关：隐藏10个
            5: 12  // 第5关：隐藏12个
        };
        
        // 初始化游戏
        this.init();
    }
    
    checkEmojiSupport() {
        try {
            // 创建一个canvas来测试Emoji渲染
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            // 设置canvas尺寸
            canvas.width = 30;
            canvas.height = 30;
            
            // 清除canvas
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // 绘制一个测试Emoji
            ctx.font = '20px Arial, sans-serif';
            ctx.fillText('🐰', 5, 20);
            
            // 检查canvas是否有内容
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;
            
            // 检查是否有非透明像素
            for (let i = 3; i < data.length; i += 4) {
                if (data[i] > 0) {
                    return true; // 有内容，说明Emoji被渲染了
                }
            }
            
            return false; // 没有内容，说明Emoji可能没有被渲染
        } catch (error) {
            console.warn('Emoji支持检测失败:', error);
            return false; // 出错时假设不支持
        }
    }
    
    getShapeDisplay(shapeObj) {
        // 直接使用彩色形状，不检查Emoji支持
        return this.createShapeElement(shapeObj);
    }
    
    createShapeElement(shapeObj) {
        // 创建一个简单的彩色形状HTML
        // 使用内联样式确保立即显示
        return `<div class="shape-fallback ${shapeObj.shape}" 
                    style="display:inline-block;width:40px;height:40px;"
                    title="${shapeObj.text}"
                    aria-label="${shapeObj.text}">
                </div>`;
    }
    
    init() {
        console.log('🎮 儿童数独游戏初始化...');
        
        // 生成新游戏
        this.generateNewGame();
        
        // 开始计时
        this.startTimer();
        
        // 更新UI
        this.updateUI();
        
        this.isPlaying = true;
        console.log('✅ 游戏初始化完成');
    }
    
    generateNewGame() {
        console.log(`生成第 ${this.currentLevel} 关游戏...`);
        
        // 重置游戏板
        this.board = this.createEmptyBoard();
        this.fixedCells = [];
        
        // 生成有效的4x4数独
        this.generateValidBoard();
        
        // 保存解决方案
        this.solution = this.board.map(row => [...row]);
        
        // 根据难度隐藏一些单元格
        this.hideCellsForDifficulty();
        
        console.log('游戏板生成完成:', this.board);
    }
    
    createEmptyBoard() {
        return Array(this.size).fill().map(() => Array(this.size).fill(null));
    }
    
    generateValidBoard() {
        // 改进的棋盘生成算法，确保生成有效且可解的棋盘
        console.log('🎮 开始生成儿童数独棋盘...');
        
        const maxAttempts = 50;
        let attempts = 0;
        
        while (attempts < maxAttempts) {
            // 重置棋盘和固定单元格
            this.board = Array(this.size).fill().map(() => Array(this.size).fill(null));
            this.fixedCells = [];
            
            // 尝试生成棋盘
            if (this.tryGenerateBoard()) {
                console.log(`✅ 成功生成有效棋盘（尝试次数: ${attempts + 1}）`);
                
                // 验证生成的棋盘
                if (this.validateCompleteBoard()) {
                    console.log('✅ 棋盘验证通过');
                    return;
                } else {
                    console.log('⚠️ 棋盘验证失败，重新生成...');
                }
            }
            
            attempts++;
        }
        
        // 如果多次尝试失败，使用备用方案
        console.warn(`❌ 经过 ${maxAttempts} 次尝试仍无法生成有效棋盘，使用备用方案`);
        this.useFallbackBoard();
    }
    
    tryGenerateBoard() {
        const shapes = this.getLevelShapes();
        
        // 生成有效的第一行
        const firstRow = this.generateValidFirstRow(shapes);
        if (!firstRow) return false;
        
        // 填充第一行
        for (let col = 0; col < this.size; col++) {
            this.board[0][col] = firstRow[col];
            this.fixedCells.push({ row: 0, col: col });
        }
        
        // 使用改进的回溯算法填充剩余部分
        return this.solveBoardImproved(1, 0);
    }
    
    generateValidFirstRow(shapes) {
        // 确保第一行没有重复（实际上不会重复，因为来自不同形状）
        const shuffled = [...shapes].sort(() => Math.random() - 0.5);
        return shuffled.slice(0, this.size);
    }
    
    solveBoardImproved(row, col) {
        if (row === this.size) {
            return true; // 所有行都填充完成
        }
        
        if (col === this.size) {
            return this.solveBoardImproved(row + 1, 0); // 移动到下一行
        }
        
        // 如果这个位置已经有值，跳过
        if (this.board[row][col] !== null) {
            return this.solveBoardImproved(row, col + 1);
        }
        
        // 获取可用的图形并随机打乱
        const availableShapes = this.getAvailableShapes(row, col);
        const shuffledShapes = [...availableShapes].sort(() => Math.random() - 0.5);
        
        for (const shape of shuffledShapes) {
            if (this.isValidPlacement(row, col, shape)) {
                this.board[row][col] = shape;
                this.fixedCells.push({ row, col });
                
                if (this.solveBoardImproved(row, col + 1)) {
                    return true;
                }
                
                // 回溯
                this.board[row][col] = null;
                this.fixedCells = this.fixedCells.filter(cell => 
                    !(cell.row === row && cell.col === col));
            }
        }
        
        return false;
    }
    
    validateCompleteBoard() {
        // 验证整个棋盘是否符合数独规则
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                const shape = this.board[row][col];
                if (shape === null) {
                    console.warn(`❌ 棋盘位置(${row},${col})为空`);
                    return false;
                }
                
                // 临时移除当前位置的图案进行检查
                this.board[row][col] = null;
                const isValid = this.isValidPlacement(row, col, shape);
                this.board[row][col] = shape;
                
                if (!isValid) {
                    console.warn(`❌ 棋盘位置(${row},${col})=${shape.text||shape.emoji}违反规则`);
                    return false;
                }
            }
        }
        return true;
    }
    
    useFallbackBoard() {
        // 使用已知有效的备用棋盘
        console.log('使用备用棋盘...');
        const shapes = this.getLevelShapes();
        
        // 一个已知有效的4x4数独布局
        if (shapes.length >= 4) {
            this.board = [
                [shapes[0], shapes[1], shapes[2], shapes[3]],
                [shapes[2], shapes[3], shapes[0], shapes[1]],
                [shapes[1], shapes[0], shapes[3], shapes[2]],
                [shapes[3], shapes[2], shapes[1], shapes[0]]
            ];
            
            // 所有单元格都是固定的（对于备用棋盘）
            this.fixedCells = [];
            for (let row = 0; row < this.size; row++) {
                for (let col = 0; col < this.size; col++) {
                    this.fixedCells.push({ row, col });
                }
            }
        }
    }
    
    solveBoard(row, col) {
        if (row === this.size) {
            return true; // 所有行都填充完成
        }
        
        if (col === this.size) {
            return this.solveBoard(row + 1, 0); // 移动到下一行
        }
        
        // 如果这个位置已经有值（来自第一行），跳过
        if (this.board[row][col] !== null) {
            return this.solveBoard(row, col + 1);
        }
        
        // 获取可用的图形
        const availableShapes = this.getAvailableShapes(row, col);
        
        // 随机打乱可用图形
        const shuffledShapes = [...availableShapes].sort(() => Math.random() - 0.5);
        
        for (const shape of shuffledShapes) {
            if (this.isValidPlacement(row, col, shape)) {
                this.board[row][col] = shape;
                this.fixedCells.push({ row, col });
                
                if (this.solveBoard(row, col + 1)) {
                    return true;
                }
                
                // 回溯
                this.board[row][col] = null;
                this.fixedCells = this.fixedCells.filter(cell => 
                    !(cell.row === row && cell.col === col));
            }
        }
        
        return false;
    }
    
    getAvailableShapes(row, col) {
        // 获取当前关卡可用的图形（前4个）
        return this.getLevelShapes();
    }
    
    getLevelShapes() {
        // 根据关卡返回不同数量的图形
        const shapeCount = Math.min(4 + Math.floor((this.currentLevel - 1) / 2), 8);
        return this.shapes.slice(0, shapeCount);
    }
    
    getLevelShapeObjects() {
        // 返回图形对象数组
        const shapeCount = Math.min(4 + Math.floor((this.currentLevel - 1) / 2), 8);
        return this.shapes.slice(0, shapeCount);
    }
    
    getShapeByEmoji(emoji) {
        return this.shapes.find(shape => shape.emoji === emoji);
    }
    
    getShapeByText(text) {
        return this.shapes.find(shape => shape.text === text);
    }
    
    isValidPlacement(row, col, shape) {
        // 如果当前位置已经有图案，不能放置
        if (this.board[row][col] !== null) {
            return false;
        }
        
        // 检查行：同一行不能有相同图案
        for (let c = 0; c < this.size; c++) {
            if (this.board[row][c] === shape) {
                return false;
            }
        }
        
        // 检查列：同一列不能有相同图案
        for (let r = 0; r < this.size; r++) {
            if (this.board[r][col] === shape) {
                return false;
            }
        }
        
        // 检查2x2小方格：同一小方格内不能有相同图案
        const startRow = Math.floor(row / 2) * 2;
        const startCol = Math.floor(col / 2) * 2;
        
        for (let r = startRow; r < startRow + 2; r++) {
            for (let c = startCol; c < startCol + 2; c++) {
                if (this.board[r][c] === shape) {
                    return false;
                }
            }
        }
        
        return true;
    }
    
    hideCellsForDifficulty() {
        const cellsToHide = this.levelDifficulty[this.currentLevel] || 4;
        const hiddenCells = [];
        
        // 收集所有非固定单元格
        const allCells = [];
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                allCells.push({ row, col });
            }
        }
        
        // 随机选择要隐藏的单元格
        for (let i = 0; i < cellsToHide && i < allCells.length; i++) {
            const randomIndex = Math.floor(Math.random() * allCells.length);
            const cell = allCells.splice(randomIndex, 1)[0];
            
            // 从固定单元格中移除
            this.fixedCells = this.fixedCells.filter(fixed => 
                !(fixed.row === cell.row && fixed.col === cell.col));
            
            // 清空该单元格
            this.board[cell.row][cell.col] = null;
            hiddenCells.push(cell);
        }
        
        console.log(`隐藏了 ${hiddenCells.length} 个单元格`);
    }
    
    placeShape(row, col, shape) {
        if (!this.isPlaying || this.isCompleted) {
            return false;
        }
        
        // 检查是否是固定单元格
        const isFixed = this.fixedCells.some(cell => 
            cell.row === row && cell.col === col);
        
        if (isFixed) {
            console.log('不能修改固定单元格');
            return false;
        }
        
        // 检查放置是否有效
        if (!this.isValidPlacement(row, col, shape)) {
            console.log('无效的放置位置');
            return false;
        }
        
        // 放置图形
        this.board[row][col] = shape;
        console.log(`在 (${row}, ${col}) 放置 ${shape}`);
        
        // 检查游戏是否完成
        this.checkCompletion();
        
        return true;
    }
    
    removeShape(row, col) {
        if (!this.isPlaying || this.isCompleted) {
            return false;
        }
        
        // 检查是否是固定单元格
        const isFixed = this.fixedCells.some(cell => 
            cell.row === row && cell.col === col);
        
        if (isFixed) {
            console.log('不能移除固定单元格');
            return false;
        }
        
        // 移除图形
        this.board[row][col] = null;
        console.log(`从 (${row}, ${col}) 移除图形`);
        
        return true;
    }
    
    getHint() {
        if (!this.isPlaying || this.isCompleted) {
            return null;
        }
        
        // 查找第一个空单元格
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (this.board[row][col] === null) {
                    const correctShape = this.solution[row][col];
                    this.hintCount++;
                    console.log(`提示: (${row}, ${col}) 应该是 ${correctShape}`);
                    return { row, col, shape: correctShape };
                }
            }
        }
        
        return null;
    }
    
    checkBoard() {
        const errors = [];
        
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                const currentShape = this.board[row][col];
                const correctShape = this.solution[row][col];
                
                if (currentShape !== null && currentShape !== correctShape) {
                    errors.push({ row, col });
                }
            }
        }
        
        return errors;
    }
    
    checkCompletion() {
        // 检查是否所有单元格都已填充
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (this.board[row][col] === null) {
                    return false;
                }
            }
        }
        
        // 检查是否正确
        const errors = this.checkBoard();
        if (errors.length === 0) {
            this.completeGame();
            return true;
        }
        
        return false;
    }
    
    completeGame() {
        console.log('🎉 游戏完成！');
        this.isCompleted = true;
        this.stopTimer();
        
        // 显示胜利弹窗
        this.showVictoryModal();
    }
    
    showVictoryModal() {
        // 这个方法将在UI类中实现
        if (window.uiInstance && window.uiInstance.showVictoryModal) {
            window.uiInstance.showVictoryModal();
        }
    }
    
    startTimer() {
        this.startTime = Date.now();
        this.timerInterval = setInterval(() => {
            this.elapsedTime = Date.now() - this.startTime;
            this.updateTimerDisplay();
        }, 1000);
    }
    
    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }
    
    updateTimerDisplay() {
        const seconds = Math.floor(this.elapsedTime / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        
        const timeString = `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
        
        // 更新UI显示
        if (window.uiInstance && window.uiInstance.updateTimer) {
            window.uiInstance.updateTimer(timeString);
        }
    }
    
    getFormattedTime() {
        const seconds = Math.floor(this.elapsedTime / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    
    updateUI() {
        // 这个方法将在UI类中实现
        if (window.uiInstance && window.uiInstance.updateGameUI) {
            window.uiInstance.updateGameUI();
        }
    }
    
    nextLevel() {
        if (this.currentLevel < this.maxLevels) {
            this.currentLevel++;
            this.resetGame();
        } else {
            console.log('🎊 所有关卡已完成！');
            // 可以在这里添加游戏完成的庆祝
        }
    }
    
    resetGame() {
        this.stopTimer();
        this.selectedShape = null;
        this.selectedCell = null;
        this.hintCount = 0;
        this.elapsedTime = 0;
        this.isPlaying = true;
        this.isCompleted = false;
        
        this.generateNewGame();
        this.startTimer();
        this.updateUI();
        
        console.log(`🔄 重置游戏，开始第 ${this.currentLevel} 关`);
    }
    
    getGameState() {
        return {
            board: this.board.map(row => [...row]),
            solution: this.solution.map(row => [...row]),
            fixedCells: [...this.fixedCells],
            currentLevel: this.currentLevel,
            maxLevels: this.maxLevels,
            elapsedTime: this.elapsedTime,
            hintCount: this.hintCount,
            isPlaying: this.isPlaying,
            isCompleted: this.isCompleted,
            selectedShape: this.selectedShape,
            selectedCell: this.selectedCell
        };
    }
    
    // 公开方法供UI调用
    setSelectedShape(shape) {
        this.selectedShape = shape;
        console.log(`选中图形: ${shape}`);
    }
    
    getSelectedShape() {
        return this.selectedShape;
    }
    
    setSelectedCell(row, col) {
        this.selectedCell = { row, col };
        console.log(`选中单元格: (${row}, ${col})`);
    }
    
    getSelectedCell() {
        return this.selectedCell;
    }
    
    getProgress() {
        let filledCells = 0;
        let totalCells = 0;
        
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (!this.fixedCells.some(cell => cell.row === row && cell.col === col)) {
                    totalCells++;
                    if (this.board[row][col] !== null) {
                        filledCells++;
                    }
                }
            }
        }
        
        return totalCells > 0 ? Math.round((filledCells / totalCells) * 100) : 0;
    }
    
    // === 新增方法：处理固定图案并确保有解 ===
    
    generatePuzzleWithFixedPatterns(fixedPatterns) {
        /**
         * 生成带有固定图案的数独谜题
         * @param {Array} fixedPatterns - 固定图案数组，格式: [{row, col, shape}, ...]
         * @returns {boolean} - 是否成功生成
         */
        console.log('🎯 生成带有固定图案的数独谜题...');
        
        // 重置棋盘
        this.board = Array(this.size).fill().map(() => Array(this.size).fill(null));
        this.fixedCells = [];
        
        // 1. 放置固定图案
        for (const pattern of fixedPatterns) {
            const { row, col, shape } = pattern;
            
            // 验证固定图案位置有效
            if (row < 0 || row >= this.size || col < 0 || col >= this.size) {
                console.error(`❌ 固定图案位置无效: (${row},${col})`);
                return false;
            }
            
            // 检查固定图案本身不违反规则
            this.board[row][col] = shape;
            this.fixedCells.push({ row, col });
        }
        
        // 2. 验证固定图案不冲突
        if (!this.validateFixedPatterns()) {
            console.error('❌ 固定图案之间存在冲突');
            return false;
        }
        
        // 3. 尝试填充剩余单元格
        const success = this.solveRemainingCells();
        
        if (success) {
            console.log('✅ 成功生成带有固定图案的谜题');
            return true;
        } else {
            console.error('❌ 无法生成有效谜题：固定图案导致无解');
            return false;
        }
    }
    
    validateFixedPatterns() {
        // 验证所有固定图案是否符合数独规则
        for (const cell of this.fixedCells) {
            const { row, col } = cell;
            const shape = this.board[row][col];
            
            if (shape === null) continue;
            
            // 临时移除进行检查
            this.board[row][col] = null;
            const isValid = this.isValidPlacement(row, col, shape);
            this.board[row][col] = shape;
            
            if (!isValid) {
                console.error(`❌ 固定图案(${row},${col})违反规则`);
                return false;
            }
        }
        return true;
    }
    
    solveRemainingCells() {
        // 使用回溯算法填充剩余单元格
        return this.backtrackRemaining(0, 0);
    }
    
    backtrackRemaining(row, col) {
        if (row === this.size) return true;
        if (col === this.size) return this.backtrackRemaining(row + 1, 0);
        
        // 如果这个位置是固定图案，跳过
        if (this.board[row][col] !== null) {
            return this.backtrackRemaining(row, col + 1);
        }
        
        // 获取可用的图形
        const availableShapes = this.getAvailableShapes(row, col);
        const shuffledShapes = [...availableShapes].sort(() => Math.random() - 0.5);
        
        for (const shape of shuffledShapes) {
            if (this.isValidPlacement(row, col, shape)) {
                this.board[row][col] = shape;
                
                if (this.backtrackRemaining(row, col + 1)) {
                    return true;
                }
                
                // 回溯
                this.board[row][col] = null;
            }
        }
        
        return false;
    }
    
    // 检查棋盘是否有解
    checkSolvability() {
        console.log('🔍 检查棋盘可解性...');
        
        // 复制当前棋盘状态
        const originalBoard = this.board.map(row => [...row]);
        const originalFixedCells = [...this.fixedCells];
        
        // 尝试求解
        const solvable = this.backtrackRemaining(0, 0);
        
        // 恢复原始状态
        this.board = originalBoard;
        this.fixedCells = originalFixedCells;
        
        console.log(solvable ? '✅ 棋盘有解' : '❌ 棋盘无解');
        return solvable;
    }
    
    // 获取当前棋盘的解决方案（用于提示）
    getSolution() {
        const originalBoard = this.board.map(row => [...row]);
        const solution = Array(this.size).fill().map(() => Array(this.size).fill(null));
        
        // 复制固定图案
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (originalBoard[row][col] !== null) {
                    solution[row][col] = originalBoard[row][col];
                }
            }
        }
        
        // 尝试求解
        const tempBoard = originalBoard.map(row => [...row]);
        this.board = tempBoard;
        
        if (this.backtrackRemaining(0, 0)) {
            // 复制解决方案
            for (let row = 0; row < this.size; row++) {
                for (let col = 0; col < this.size; col++) {
                    solution[row][col] = this.board[row][col];
                }
            }
        }
        
        // 恢复原始棋盘
        this.board = originalBoard;
        
        return solution;
    }
}

// 全局导出
window.KidsSudoku = KidsSudoku;