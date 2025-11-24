(() => {
    document.addEventListener('DOMContentLoaded', () => {
        /** 正则常量 */
        const LINE_RE = /\[(\d+:\d+\.\d+)\](.*)/;
        const TIME_RE = /\[(\d+):(\d+(?:\.\d+)?)\]/;
        const INFO_RE = {
            album: /\[al:(.*)\]/,
            artist: /\[ar:(.*)\]/,
            title: /\[ti:(.*)\]/,
            by: /\[by:(.*)\]/
        };

        /** 读取 URL hash 并构造资源路径 */
        const idx = location.hash.slice(1).split('?')[0];
        let bookNumber = idx.replace("NCE", "")
        if (!bookNumber) {
            bookNumber = 1
        }
        let lessonsData = {}

        /** DOM 引用 */
        const audio = document.getElementById('player');
        const content = document.getElementById('content');
        const bookTitleEl = document.getElementById('book-title');
        const bookImgEl = document.getElementById('book-img');
        const lessonTitleEl = document.getElementById('lesson-title');
        const lessonLRCByEl = document.getElementById('lesson-lrc-by');

        /** 数据结构 */
        const state = {
            data: [],          // [{en, cn, start, end}]
            album: '',
            artist: '',
            title: '',
            by: '',
            segmentEnd: 0,
            activeIdx: -1
        };

        loadData().then(() => {
            console.log('数据加载成功:', lessonsData);
            // 初始化所有课文列表
            for (let i = 1; i <= 4; i++) {
                console.log('生成第', i, '册课文列表');
                generateLessons(i);
            }
        }).catch(error => {
            console.error('数据加载失败:', error);
        })

        async function loadData() {
            const dataSrc = 'static/data.json';
            const dataRes = await fetch(dataSrc);
            lessonsData = await dataRes.json();
        }

        // 生成课文列表的函数
        function generateLessons(bookNumber) {
            const container = document.getElementById(`book-${bookNumber}-lessons`);
            const lessons = lessonsData[bookNumber];

            container.innerHTML = '';
            lessons.forEach((lesson, index) => {
                let lessonNumber = index + 1
                if (bookNumber === 1) {
                    lessonNumber = index * 2 + 1;
                    lessonNumber = `${lessonNumber}&${lessonNumber+1}`;
                }
                // 创建div元素，而不是a标签
                const lessonElement = document.createElement('div');
                lessonElement.className = 'lesson-item';
                lessonElement.innerHTML = `
                    <span class="lesson-number">第${lessonNumber}课</span>
                    <span class="lesson-title">${lesson.title}</span>
                `;
                // 点击事件：加载并显示该课文的歌词和音频
                lessonElement.addEventListener('click', () => {
                    console.log('点击了课程:', lesson.filename);
                    const filename = `NCE${bookNumber}/${lesson.filename}`;
                    loadLesson(filename);
                });
                container.appendChild(lessonElement);
            });
        }

        /** -------------------------------------------------
         *  加载指定课文
         * ------------------------------------------------- */
        async function loadLesson(filename) {
            console.log('加载课程:', filename);
            if (!filename) return;
            
            // 解析文件名获取信息
            const parts = filename.split('/');
            if (parts.length !== 2) {
                console.error('无效的文件名格式:', filename);
                return;
            }
            const book = parts[0];
            const lessonFilename = parts[1];
            
            const bookImgSrc = `images/${book}.jpg`;
            const mp3Src = `${filename}.mp3`;
            const lrcSrc = `${filename}.lrc`;

            console.log('设置音频源:', mp3Src);
            console.log('设置图片源:', bookImgSrc);
            
            // 设置音频源
            audio.src = mp3Src;
            bookImgEl.src = bookImgSrc;
            bookImgEl.alt = book;

            // 加载并解析LRC文件
            try {
                await loadLrc(lrcSrc);
                console.log('LRC文件加载成功');
            } catch (error) {
                console.error('LRC文件加载失败:', error);
            }
        }

        /** -------------------------------------------------
         *  元信息解析
         * ------------------------------------------------- */
        function parseInfo(line) {
            for (const key in INFO_RE) {
                const m = line.match(INFO_RE[key]);
                if (m) state[key] = m[1];
            }
        }

        /** -------------------------------------------------
         *  时间解析
         * ------------------------------------------------- */
        function parseTime(tag) {
            const m = TIME_RE.exec(tag);
            return m ? parseInt(m[1], 10) * 60 + parseFloat(m[2]) - 0.5 : 0;
        }

        /** -------------------------------------------------
         *  LRC 解析
         * ------------------------------------------------- */
        async function loadLrc(lrcSrc) {
            const lrcRes = await fetch(lrcSrc);
            const text = await lrcRes.text();
            const lines = text.split(/\r?\n/).filter(Boolean);

            // 重置状态
            state.data = [];
            state.album = '';
            state.artist = '';
            state.title = '';
            state.by = '';
            state.segmentEnd = 0;
            state.activeIdx = -1;

            lines.forEach((raw, i) => {
                const line = raw.trim();
                const match = line.match(LINE_RE);
                if (!match) {
                    parseInfo(line);
                    return;
                }

                const start = parseTime(`[${match[1]}]`);
                const [en, cn = ''] = match[2].split('|').map(s => s.trim());

                let end = 0;
                for (let j = i + 1; j < lines.length; j++) {
                    const nxt = lines[j].match(LINE_RE);
                    if (nxt) {
                        end = parseTime(`[${nxt[1]}]`);
                        break;
                    }
                }
                state.data.push({en, cn, start, end});
            });
            render();
        }

        /** -------------------------------------------------
         *  渲染
         * ------------------------------------------------- */
        function render() {
            bookTitleEl.textContent = state.album;
            lessonTitleEl.textContent = state.title;
            lessonLRCByEl.textContent = state.by;

            const sentencesHTML = state.data.map(
                (item, idx) =>
                    `<div class="sentence" data-idx="${idx}">
                    <div class="en">${item.en}</div>
                    <div class="cn">${item.cn}</div>
                </div>`
            ).join('');
            const footerHTML = `
                        <div class="end">
                            <p>---谢谢点赞支持---</p>
                              <p>❤️❤️❤️</p>
                              <a target="_blank" href="https://ichochy.com"><p>By iChochy</p></a>
                               <a target="_blank" href="https://xhslink.com/m/52f8T8nQrSZ"><p>此版本修改自'美林在学习'</p></a>
                        </div>
            `;
            content.innerHTML = sentencesHTML + footerHTML;

            // 绑定句子点击事件
            bindSentenceEvents();
        }

        /** -------------------------------------------------
         *  播放区间
         * ------------------------------------------------- */
        function playSegment(start, end) {
            state.segmentEnd = end;
            audio.currentTime = start;
            audio.play();
            state.activeIdx = -1;
        }

        /** -------------------------------------------------
         *  高亮 & 自动滚动
         * ------------------------------------------------- */
        function highlight(idx) {
            if (idx === state.activeIdx) return;
            const prev = content.querySelector('.sentence.active');
            if (prev) prev.classList.remove('active');
            const cur = content.querySelector(`.sentence[data-idx="${idx}"]`);
            if (cur) {
                cur.classList.add('active');
                cur.scrollIntoView({behavior: 'smooth', block: 'center'});
            }
            state.activeIdx = idx;
        }

        /** -------------------------------------------------
         *  句子点击事件绑定
         * ------------------------------------------------- */
        function bindSentenceEvents() {
            const sentences = content.querySelectorAll('.sentence');
            sentences.forEach(sentence => {
                sentence.addEventListener('click', () => {
                    const idx = Number(sentence.dataset.idx);
                    const {start, end} = state.data[idx];
                    playSegment(start, end);
                });
            });
        }

        // 音频播放事件监听
        audio.addEventListener('timeupdate', () => {
            const cur = audio.currentTime;
            // 区间结束自动暂停
            if (state.segmentEnd && cur >= state.segmentEnd) {
                audio.pause();
                audio.currentTime = state.segmentEnd;
                state.segmentEnd = 0;
                state.activeIdx = -1;
                return;
            }

            // 找到当前句子索引
            const idx = state.data.findIndex(
                item => cur > item.start && (cur < item.end || !item.end)
            );
            if (idx !== -1) highlight(idx);
        });

    })
})()