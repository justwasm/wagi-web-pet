import * as tpl from "./template";
import * as utils from "./utils";

/**
 * webPet配置模型
 */
interface WebPetOptions {
    //  名称
    name?: string
    //  脚印
    footPrint?: boolean
    //  是否展示
    isShow?: boolean,
    //  首次出现位置
    firstPosition?: string | object
    //  操作
    operate?: {
        chat?: boolean
    }
    //  行为
    action?: {
        //  间隔
        interval?: {
            randomMove?: number
            randomSay?: number
        }
        //  首次招呼
        firstGreet?: boolean
        //  随机走动
        randomMove?: boolean
        //  随机说话
        randomSay?: boolean
    }
    //  状态图片
    statusImg?: {
        //  默认
        default?: string
        //  触摸
        hover?: string
        //  移动
        move?: string
    }
    //  服务端配置
    server?: {
        //  回答时的配置
        answer?: {
            url: string
            dataPath?: string
            separator?: string
            method?: string
            [propName: string]: any
        }
        //  学习时的配置
        learn?: {
            url: string
            dataPath?: string
            [propName: string]: any
        }
        //  上报配置
        report?: {
            url: string
            headers: {
                [propName: string]: any    
            }
            [propName: string]: any
        }
    }
    //  事件
    on?: {
        created?: Function
        mounted?: Function
    }
}

/**
 * 分析数据模型
 */
interface analyticsData {
    /**
     * 操作相关
     * 点击最多，触摸webpet次数
     */
    operateInfo?: {
        //  触摸宠物次数
        hoverPet?: number
    }
    //  本次会话信息
    sessionInfo?: {
        //  语言
        language?: string
        //  用户设备
        userAgent?: string
        //  打开时间
        startTime?: number
        //  关闭时间
        endTime?: number
        //  总会话时间
        sessionTime?: number
        //  入口来源
        refer?: string
        //  白屏时间
        firstPaintTime?: number
        //  首屏时间
        domReady?: number
        //  总下载时间
        loaded?: number
    }
    //  聊天信息
    chatInfo?: any[]
}

class WebPet {
    [key: string]: any;

    //  容器
    private container: HTMLElement;
    //  pet
    private pet: HTMLElement;
    //  消息外壳
    private messageEl: HTMLElement;
    //  消息展示容器
    private msg: HTMLElement;
    //  菜单
    private menu: HTMLElement;
    //  操作区域
    private operate: HTMLElement;
    /**
     * 状态
     * default  默认
     * move     移动
     */
    private status: string;
    //  消息状态
    private messageState: { isOpen: boolean; type: string; interval?: any };
    //  脚印外壳队列
    private pawWrapQueue: HTMLElement[] = [];
    //  动画帧ID
    private animationId: number | null = null;
    //  分析数据
    private analyticsData: analyticsData = {
        operateInfo: {
            hoverPet: 0
        },
        sessionInfo: {}
    };
    //  默认配置
    private options: WebPetOptions = {
        name: "pet",
        footPrint: true,
        isShow: true,
        firstPosition: "rightLower",
        operate: {
            chat: true
        },
        action: {
            interval: {
                randomMove: 35000,
                randomSay: 30000
            },
            firstGreet: true,
            randomMove: true,
            randomSay: true
        },
        statusImg: {
            default: "src/web-pet/default.png",
            hover: "src/web-pet/move.png",
            move: "src/web-pet/default.png"
        },
        server: {
            answer: {
                url: "",
                method: "POST",
                dataPath: "data",
                separator: "."
            },
            learn: {
                url: "",
                method: "POST"
            },
            report: {
                url: "",
                headers: {
                    type: 'application/x-www-form-urlencoded'
                }
            }
        },
        on: {
            created() { },
            mounted() { }
        }
    }

    constructor(options?: WebPetOptions) {
        if (typeof window === 'undefined') {
            throw new Error("Sorry, I can only play in the browser.")
        }

        if (options) {
            this.options = utils.deepMerge(this.options, options);
        }

        this.trigger("created")
            .init()
            .checkDictionary()
            .actionEvent()
            .done();
    }

    /**
     * 创建webPet
     */
    private create(options: WebPetOptions) {
        if (options) {
            this.options = utils.deepMerge(this.options, options);
        }

        this.trigger("created")
            .init()
            .checkDictionary()
            .actionEvent()
            .done();
    }

    /**
     * 初始化WebPet各结构与状态
     */
    private init() {
        this.container = utils.createElement(tpl.container) as HTMLElement;
        this.pet = utils.createElement(tpl.pet) as HTMLElement;
        this.messageEl = utils.createElement(tpl.message) as HTMLElement;
        this.messageState = { isOpen: false, type: "default" };
        this.msg = this.messageEl.querySelector("div.pet-msg") as HTMLElement;
        this.menu = utils.createElement(tpl.menu) as HTMLElement;
        this.menu.addEventListener("click", (e) => {
            const target = e.target as HTMLElement;
            const fn = target.getAttribute("data-fn");
            if (fn && this[fn]) {
                this[fn]().toggleMenu("fadeOut");
            }
        });
        this.operate = this.initOperate();

        this.container.appendChild(this.pet);
        this.container.appendChild(this.messageEl);
        this.container.appendChild(this.menu);
        this.container.appendChild(this.operate);
        this.changeStatus("default");
        
        if (!this.options.isShow) {
            this.hide(true);
        }
        return this;
    }

    //  右键菜单时的回调函数
    private chat() {
        this.toggleOperateContent("chat");
        return this;
    }

    //  检查本地词典
    private checkDictionary() {
        if (!localStorage.getItem("petDictionary")) {
            localStorage.setItem("petDictionary", JSON.stringify(utils.defaultDictionary));
        }
        return this;
    }

    //  根据配置生成操作区域
    private initOperate() {
        const $operate = utils.createElement(tpl.operate) as HTMLElement;
        const operateList = $operate.querySelector("div.pet-operate-list") as HTMLElement;
        const switchAnimate = $operate.querySelector("div.switch-animate") as HTMLElement;

        for (const i in this.options.operate) {
            const $btn = utils.createElement(tpl[`${i}Btn`]) as HTMLElement;
            $btn.addEventListener("click", () => {
                return this.toggleOperateContent(i);
            });
            const $content = utils.createElement(tpl[`${i}Content`]) as HTMLElement;
            const $return_btn = utils.createElement(tpl.returnBtn) as HTMLElement;
            $return_btn.addEventListener("click", () => {
                return this.toggleOperateContent();
            });
            this.onContentEvent($content, i);

            operateList.appendChild($btn);
            switchAnimate.appendChild($content);
            switchAnimate.appendChild($return_btn);
        }
        return $operate;
    }

    /**
     * 监听操作区域各功能事件
     * @param $content 
     * @param type 切换的类型
     */
    private onContentEvent($content: HTMLElement, type: string) {
        if (type == "chat") {
            $content.addEventListener("keydown", (e: KeyboardEvent) => {
                if (e.keyCode == 13) {
                    const target = e.target as HTMLInputElement;
                    //  生成回复内容
                    this.initAnswer(target.value);
                    //  清空输入框内容
                    target.value = "";
                }
            });
        }
    }

    /**
     * 切换操作区域内容
     * @param type 切换的类型
     */
    private toggleOperateContent(type?: string) {
        const $switch = this.operate.querySelector(".switch-animate") as HTMLElement;
        const $target = $switch.querySelector(`[data-type=${type}]`) as HTMLElement;
        const distant = type ? -50 * ($switch.children.length - 1) : 0;
        $switch.style.top = `${distant}px`;
    }

    /**
     * 根据配置，进行信息处理分发
     * @param value 用户输入的内容
     */
    private initAnswer(value: string) {
        const server = this.options.server || {};
        
        const question = value;

        let questions: any = (localStorage as any).questions;
        
        if(questions) {
            questions = [...JSON.parse(decodeURIComponent(questions)), question];
        } else {
            questions = [question];
        }

        (localStorage as any).questions = encodeURIComponent(JSON.stringify(questions));
        //  当存在服务端配置
        (server.answer?.url) ? this.answerFromServer(value) : this.answerFromBrowser(value);
    }

    /**
     * 根据服务端配置，请求拉取消息
     * @param value 用户输入的内容
     */
    private answerFromServer(value: string) {
        const that = this;
        const server = that.options.server || {};
        const answerConfig = server.answer || {};
        
        const opt: any = {
            url: answerConfig.url,
            method: answerConfig.method || "POST",
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            data: { msg: value }
        };

        fetch(opt.url, {
            method: opt.method,
            headers: opt.headers,
            body: new URLSearchParams(opt.data)
        })
        .then(res => res.json())
        .then(result => {
            const answerText = utils.getDeepAttrValue(result, answerConfig.dataPath || "data", answerConfig.separator || ".");
            that.message(answerText);
        })
        .catch(() => {
            that.message("抱歉，服务出了点问题");
        });
    }

    /**
     * 处理消息
     * @param value 
     */
    private answerFromBrowser(value: string) {
        const petDictionary: any = JSON.parse(localStorage.getItem("petDictionary") || "{}");
        let answerText: string = "";
        try {
            (petDictionary.answer || []).forEach((item: any) => {
                if (item.key.includes(value)) {
                    answerText = item.value;
                }
            });
        } catch (e) {
            console.info("词典上似乎不存在answer分类。");
        }
        this.message(answerText || "抱歉，这个我不会。");
    }

    /**
     * 根据配置信息生成对话框
     * @param param 文本或配置
     */
    private message(param: string | { [propName: string]: any }) {
        if (!param) {
            throw new Error("请传递配置以生成消息框");
        }
        const msgOperate = this.messageEl.querySelector(".pet-msg-operate") as HTMLElement;

        //  消息框状态
        const state = this.messageState;
        this.msg.textContent = "";
        this.msg.style.display = "none";
        msgOperate.textContent = "";
        msgOperate.style.display = "none";

        if (typeof param === "string") {
            state.type = "default";
            this.msg.textContent = param;
        } else {
            state.type = "confirm";
            this.msg.textContent = param.text;
            param.btnList.forEach((item: any) => {
                const btn = document.createElement("button");
                btn.textContent = item.text || (item.type == "confirm" ? "确认" : "取消");
                btn.className = `msg-btn ${item.type}`;
                btn.addEventListener("click", () => {
                    if (item.type == "cancel") {
                        this.closeMessage(true);
                    }
                    if (typeof item.fn === "function") {
                        item.fn.call(this);
                    }
                });
                msgOperate.appendChild(btn);
            });
        }

        const messageSize = utils.countMessageSize(typeof param === "string" ? param : param.text);

        if (state.isOpen) {
            this.msg.style.display = "block";
            msgOperate.style.display = "block";
            if (state.type == "default") {
                this.closeMessage(false, true);
            }
        } else {
            state.isOpen = true;
            // Animate message bubble size
            const startWidth = parseInt(this.messageEl.style.width) || 0;
            const startHeight = parseInt(this.messageEl.style.height) || 0;
            const targetWidth = messageSize.width;
            const targetHeight = messageSize.height;
            const duration = 500;
            const startTime = performance.now();

            const animateOpen = (now: number) => {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const currentWidth = startWidth + (targetWidth - startWidth) * progress;
                const currentHeight = startHeight + (targetHeight - startHeight) * progress;
                this.messageEl.style.width = `${currentWidth}px`;
                this.messageEl.style.height = `${currentHeight}px`;
                
                if (progress < 1) {
                    requestAnimationFrame(animateOpen);
                } else {
                    this.msg.style.display = "block";
                    msgOperate.style.display = "block";
                    if (state.type == "default") {
                        this.closeMessage();
                    }
                }
            };
            requestAnimationFrame(animateOpen);
        }
        return this;
    }

    /**
     * 关闭消息
     */
    private closeMessage(immediate?: boolean, noCountDown?: boolean) {
        const state = this.messageState;
        if (immediate) {
            if (state.interval) {
                clearInterval(state.interval);
                state.interval = null;
            }
            this.hideMessage();
            return;
        }

        const countDown = 5;
        this.msg.setAttribute("data-countDown", String(countDown));
        this.msg.setAttribute("data-countDown", String(countDown));
        
        const shouldCount = !state.interval && state.isOpen && state.type == "default";
        if (!noCountDown || shouldCount) {
            state.interval = setInterval(() => {
                let count = parseInt(this.msg.getAttribute("data-countDown") || "5");
                count--;
                this.msg.setAttribute("data-countDown", String(count));
                this.msg.setAttribute("data-countDown", String(count));
                if (count === 0) {
                    clearInterval(state.interval);
                    state.interval = null;
                    if (state.type == "default") {
                        this.hideMessage();
                    }
                }
            }, 1000);
        }
    }

    /**
     * 隐藏消息
     */
    private hideMessage() {
        const state = this.messageState;
        state.isOpen = false;
        this.msg.style.display = "none";
        this.msg.textContent = "";
        const msgOperate = this.messageEl.querySelector(".pet-msg-operate") as HTMLElement;
        msgOperate.style.display = "none";
        msgOperate.textContent = "";
        
        // Animate message bubble close
        const startWidth = parseInt(this.messageEl.style.width) || 0;
        const startHeight = parseInt(this.messageEl.style.height) || 0;
        const duration = 500;
        const startTime = performance.now();

        const animateClose = (now: number) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const currentWidth = startWidth * (1 - progress);
            const currentHeight = startHeight * (1 - progress);
            this.messageEl.style.width = `${currentWidth}px`;
            this.messageEl.style.height = `${currentHeight}px`;
            
            if (progress < 1) {
                requestAnimationFrame(animateClose);
            }
        };
        requestAnimationFrame(animateClose);
    }

    /**
     * 记录数据
     */
    private recordData() {
        const timing = window.performance.timing;
        const navigator = window.navigator
        const sessionInfo = this.analyticsData.sessionInfo || {};

        //  语言
        sessionInfo.language = navigator.language;
        //  用户设备
        sessionInfo.userAgent = navigator.userAgent;
        //  初始访问时间
        sessionInfo.startTime = timing.navigationStart;
        //  页面来源
        sessionInfo.refer = encodeURIComponent(document.location.href);
        //  页面准备时间
        sessionInfo.domReady = timing.domInteractive - timing.navigationStart;
        //  总下载时间
        sessionInfo.loaded = timing.loadEventStart - timing.navigationStart;

        this.analyticsData.sessionInfo = sessionInfo;
        return this;
    }

    //  处理事件动作
    private actionEvent() {
        const that = this;
        const $container = this.container;
        const $pet = this.pet;
        const options = this.options;
        const action = options.action || {};
        let isMousedown: boolean = false;
        let isMove: boolean = false;
        let _x: number;
        let _y: number;

        setTimeout(function () {
            //  五秒后首次招呼
            action.firstGreet && that.status != "hide" && that.firstGreet();
            //  设置随机移动倒计时
            action.randomMove && window.setInterval(function () {
                that.status != "hide" && that.randomMove();
            }, (action.interval || {}).randomMove || 35000);
            //  设置随机说话倒计时
            action.randomSay && window.setInterval(function () {
                that.status != "hide" && that.randomSay();
            }, (action.interval || {}).randomSay || 30000);

        }, 5000);

        (options.server?.report?.url) && (function () {
            if(!(window as any)["webPetOnReport"]) {
                (window as any)["webPetOnReport"] = true;
                window.addEventListener('unload', function () {
                    that.recordData();
                    return that.report.call(that);
                }, false);
            }
        })();

        document.addEventListener('mousemove', function (e: MouseEvent) {
            if (isMousedown) {
                that.changeStatus("move");
                const x: number = e.pageX - _x;
                const y: number = e.pageY - _y;
                const wx: number = window.innerWidth - $container.offsetWidth;
                const dy: number = document.body.offsetHeight - $container.offsetHeight;
                if (x >= 0 && x <= wx && y > 0 && y <= dy) {
                    $container.style.left = `${x}px`;
                    $container.style.top = `${y}px`;
                    isMove = true;
                }
            }
        });

        document.addEventListener('mouseup', function () {
            isMousedown = false;
        });

        $pet.addEventListener('click', function () {
            if (isMove) {
                isMove = false;
                return;
            }
            that.randomMove();
        });

        $pet.addEventListener('mousedown', function (e: MouseEvent) {
            that.stopMove();
            if (e.which == 3) {
                that.toggleMenu();
            }
            isMousedown = true;
            _x = e.pageX - parseInt($container.style.left);
            _y = e.pageY - parseInt($container.style.top);
        });

        $pet.addEventListener('contextmenu', function () {
            return false;
        });

        $pet.addEventListener('mouseover', function () {
            const operateInfo = that.analyticsData.operateInfo || { hoverPet: 0 };
            let hoverPet = operateInfo.hoverPet || 0;
            hoverPet++;
            that.initiativeSay("conversation", "hover", 5);
        });

        $container.addEventListener('mouseover', function (e: MouseEvent) {
            const target = e.target as HTMLElement;
            const className = target.className;
            const mouseInMsgBox = className == "pet-message" || target.closest(".pet-message") != null;

            //  触摸信息框，不会显示菜单
            if (!mouseInMsgBox) {
                that.toggleOperate("show");
                //  触摸状态
                that.changeStatus("hover");
            }
        });

        $container.addEventListener('mouseout', function (e: MouseEvent) {
            const target = e.target as HTMLElement;
            const nodeName = target.nodeName;
            const className = target.className;
            const activeEle = document.activeElement as HTMLElement;
            //  触摸区域为操作区域不隐藏
            if (nodeName == "div" && className == "pet-operate") { }
            //  当前激活控件为聊天窗口，不隐藏
            else if (activeEle.nodeName == "INPUT" && activeEle.className == "pet-chat") { }
            else {
                that.toggleOperate("hide");
            }
            //  如果不是在移动中，闭上眼睛
            that.status !== "move" && that.changeStatus("default");
        });

        return this;
    }

    /**
     * 结束，挂载
     */
    private done() {
        document.body.prepend(this.container);
        this.countFirstPosition();
        this.trigger("mounted");
    }

    /**
     * 计算首次出现位置
     */
    private countFirstPosition() {
        const w: number = document.body.offsetWidth;
        const h: number = document.documentElement.clientHeight;
        const firstPosition: string | object = this.options.firstPosition || "rightLower";
        const position: Record<string, { left: number; top: number }> = {
            top: { left: w / 2 - 150, top: 0 },
            rightUpper: { left: w - 150, top: 0 },
            right: { left: w - 150, top: h / 2 - 150 },
            rightLower: { left: w - 150, top: h - 150 },
            bottom: { left: w / 2 - 150, top: h - 150 },
            leftLower: { left: 0, top: h - 150 },
            left: { left: 0, top: h / 2 - 150 },
            leftUpper: { left: 0, top: 0 }
        }
        const pos = typeof firstPosition == "object" ? firstPosition : position[firstPosition as string];
        if (pos) {
            this.container.style.left = `${pos.left}px`;
            this.container.style.top = `${pos.top}px`;
        }
    }

    /**
     * 上报已收集的数据
     */
    private report() {
        const data = this.analyticsData;
        
        const sessionInfo = data.sessionInfo || {};
        //  本次会话结束时间
        sessionInfo.endTime = new Date().getTime();
        //  计算会话总时长
        const startTime = sessionInfo.startTime || 0;
        sessionInfo.sessionTime = sessionInfo.endTime - startTime;
        
        //  存在聊天内容
        if((localStorage as any).questions) {
            const questions = JSON.parse(decodeURIComponent((localStorage as any).questions));
            data.chatInfo = questions;
            (localStorage as any).questions = "";
        }

        const reportConfig = this.options.server?.report || { url: "", headers: { type: "application/x-www-form-urlencoded" } };
        const url = reportConfig.url;
        const headers = reportConfig.headers || { type: "application/x-www-form-urlencoded" };

        if (url && navigator.sendBeacon) {
            const blob = new Blob([JSON.stringify(data)], headers);
            navigator.sendBeacon(url, blob);
        } else if (url) {
            fetch(url, {
                method: "POST",
                headers: {
                    'Content-Type': headers.type || 'application/x-www-form-urlencoded'
                },
                body: JSON.stringify(data)
            });
        }
    }

    /**
     * 改变pet状态
     * @param status 状态名称
     */
    private changeStatus(status: string) {
        const statusImg = this.options.statusImg || { default: "" };
        const img = (statusImg as any)[status] || statusImg.default || "";
        this.status = status;
        this.pet.setAttribute("style", `background-image: url(${img})`);
        return this;
    }

    /**
     * 事件发布函数
     * @param event 事件名称
     */
    private trigger(event: string) {
        const on = this.options.on || {};
        const handler = on[event as keyof typeof on];
        typeof handler === "function" && handler.call(this);
        return this;
    }

    //  首次打招呼
    private firstGreet() {
        const nowHour = new Date().getHours();
        let timeSolt = "";
        if (0 <= nowHour && nowHour <= 3) {
            timeSolt = "midnight";
        } else if (5 <= nowHour && nowHour < 6) {
            timeSolt = "beforeSunrise";
        } else if (6 <= nowHour && nowHour < 9) {
            timeSolt = "earlyMorning";
        } else if (6 <= nowHour && nowHour < 12) {
            timeSolt = "morning"
        } else if (12 <= nowHour && nowHour < 18) {
            timeSolt = "afternoon"
        } else if (18 <= nowHour && nowHour < 22) {
            timeSolt = "night";
        } else if (22 <= nowHour && nowHour < 24) {
            timeSolt = "latenight";
        } else {
            timeSolt = "common";
        }
        this.initiativeSay("greet", timeSolt);
    }

    /**
     * 随机说话
     */
    private randomSay() {
        this.initiativeSay("conversation", "random");
    }

    /**
     * 根据类型和关键字，取词说话
     * @param type 触发类型
     * @param key 关键字
     * @param percent 概率
     */
    private initiativeSay(type: string, key: string, percent: number = 100) {
        if (this.messageState.type == "default") {
            const defaultDictionary = (utils.defaultDictionary as any)[type] || [];
            const afterFilter = defaultDictionary.filter((item: any) => {
                if (item["key"].split(",").includes(key)) {
                    return item;
                }
            });
            const can: boolean = ~~(Math.random() * 100) < percent;
            can && this.message(afterFilter[Math.floor(Math.random() * afterFilter.length)]["value"]);
        }
    }

    //  停止移动
    private stopMove() {
        this.pet.classList.remove("moving");
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        return this;
    }

    /**
     * 随机移动
     * @param position 移动的目标位置
     * @param speed 移动速度
     * @param callback 回调
     */
    private randomMove(position?: { top: number; left: number }, speed?: number, callback?: Function) {
        const that = this;
        const orgin = {
            top: that.container.offsetTop,
            left: that.container.offsetLeft
        };
        const target = position || { top: 0, left: 0 };
        const offset: number[] = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, -0.1, -0.2, -0.3, -0.4, -0.5, -0.6, -0.7, -0.75];

        if (!position) {
            ["top", "left"].forEach((direction) => {
                const length: number = direction == "top" ? document.body.offsetHeight : document.body.offsetWidth;
                const distant: number = Math.floor(Math.random() * offset.length);
                const value: number = length / 2 * (1 + offset[distant]);
                (target as any)[direction] = value;
            });
        }

        let pawWrap: any;
        let pawStart: number = 30;

        that.options.footPrint && (pawWrap = that.initPawWrap(orgin, target));
        that.changeStatus("move");
        that.pet.classList.add("moving");
        
        const duration = speed || 5000;
        const startTime = performance.now();
        const startLeft = that.container.offsetLeft;
        const startTop = that.container.offsetTop;
        const deltaX = (target as any).left - startLeft;
        const deltaY = (target as any).top - startTop;

        function animate(now: number) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            that.container.style.left = `${startLeft + deltaX * progress}px`;
            that.container.style.top = `${startTop + deltaY * progress}px`;

            if (pawWrap) {
                const nowPosition = {
                    top: that.container.offsetTop,
                    left: that.container.offsetLeft
                }
                const x: number = Math.abs(nowPosition.left - orgin.left);
                const y: number = Math.abs(nowPosition.top - orgin.top);
                const diagonal: number = utils.countDiagonal(x, y);
                if (diagonal - pawStart > 0) {
                    const $paw = utils.createElement(tpl.paw) as HTMLElement;
                    $paw.style.bottom = `${diagonal}px`;
                    pawWrap.$pawList.appendChild($paw);
                    pawStart = diagonal + 30;
                }
            }

            if (progress < 1) {
                that.animationId = requestAnimationFrame(animate);
            } else {
                that.animationId = null;
                that.changeStatus("default");
                that.cleanPawWrap();
                that.stopMove();
                typeof callback === "function" && callback();
            }
        }

        that.animationId = requestAnimationFrame(animate);
        return that;
    }

    /**
     * 清除脚印移动外壳
     */
    private cleanPawWrap() {
        const that = this;
        setTimeout(function () {
            if (that.status !== "move") {
                that.pawWrapQueue.forEach(($pawWrap: HTMLElement) => { $pawWrap.remove() });
                that.pawWrapQueue = [];
            }
        }, 1000);
    }

    /**
     * 生成脚印路径外壳
     * @param orgin 
     * @param target 
     */
    private initPawWrap(orgin: { top: number; left: number }, target: { top: number; left: number }) {
        const x: number = Math.abs(target.left - orgin.left);
        const y: number = Math.abs(target.top - orgin.top);
        const diagonal: number = utils.countDiagonal(x, y);
        const angle: number = Math.round((Math.asin(y / diagonal) / Math.PI * 180));

        //  脚印外壳
        const $pawWrap = utils.createElement(tpl.pawWrap) as HTMLElement;
        //  设置基础位置
        $pawWrap.style.left = `${orgin.left}px`;
        $pawWrap.style.top = `${orgin.top}px`;
        //  目标位置象限
        const quadrant: number = utils.countQuadrant(orgin, target);
        //  脚印列表
        const $pawList = $pawWrap.querySelector(".pet-paw-list") as HTMLElement;
        //  设置旋转角度及高度
        $pawList.style.transform = `rotate(${utils.countAngle(quadrant, angle)}deg)`;
        $pawList.style.height = `${diagonal}px`;
        //  挂载脚印外壳，并且推入脚印外壳队列
        document.body.prepend($pawWrap);
        this.pawWrapQueue.push($pawWrap);
        return { x, y, diagonal, angle, $pawList };
    }

    /**
     * 切换显示功能栏
     * @param type 
     */
    private toggleOperate(type: string = "show") {
        type = type == "show" ? "fadeIn" : "fadeOut";
        if (type == "fadeIn") {
            this.operate.style.display = "block";
            this.operate.style.opacity = "1";
        } else {
            this.operate.style.opacity = "0";
            setTimeout(() => {
                if (this.operate.style.opacity === "0") {
                    this.operate.style.display = "none";
                }
            }, 500);
        }
        return this;
    }

    /**
     * 切换显示菜单
     * @param type 
     */
    private toggleMenu(type?: string) {
        if (type) {
            type = type == "show" ? "fadeIn" : "fadeOut";
        }
        if (type == "fadeIn") {
            this.menu.style.display = "block";
            this.menu.style.opacity = "1";
        } else if (type == "fadeOut") {
            this.menu.style.opacity = "0";
            setTimeout(() => {
                if (this.menu.style.opacity === "0") {
                    this.menu.style.display = "none";
                }
            }, 500);
        } else {
            if (this.menu.style.display === "none") {
                this.menu.style.display = "block";
                this.menu.style.opacity = "1";
            } else {
                this.menu.style.opacity = "0";
                setTimeout(() => {
                    if (this.menu.style.opacity === "0") {
                        this.menu.style.display = "none";
                    }
                }, 500);
            }
        }
        return this;
    }

    /**
     * 显示webpet
     */
    private show() {
        if (this.status == "hide") {
            this.message("你好");
            this.container.style.display = "block";
            this.changeStatus("default");
        } else {
            console.info("目标不在隐藏状态");
        }
        return this;
    }

    /**
     * 隐藏webpet
     * @param immediate 是否立即隐藏
     */
    private hide(immediate?: boolean) {
        if (this.status == "hide") {
            console.info("目标已经隐藏了");
            return;
        }
        if (immediate) {
            this.container.style.display = "none";
            this.changeStatus("hide");
        } else {
            this.message("再见");
            setTimeout(() => {
                this.container.style.display = "none";
                this.closeMessage(true);
                this.changeStatus("hide");
            }, 3000);
        }
        return this;
    }
}

export default WebPet;
export { WebPet };
