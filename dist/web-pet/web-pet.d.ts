/**
 * webPet配置模型
 */
interface WebPetOptions {
    name?: string;
    footPrint?: boolean;
    isShow?: boolean;
    firstPosition?: string | object;
    operate?: {
        chat?: boolean;
    };
    action?: {
        interval?: {
            [propName: string]: any;
        };
        firstGreet?: boolean;
        randomMove?: boolean;
        randomSay?: boolean;
    };
    statusImg?: {
        default?: string;
        hover?: string;
        move?: string;
    };
    server?: {
        answer?: {
            url: string;
            dataPath?: string;
            [propName: string]: any;
        };
        learn?: {
            url: string;
            dataPath?: string;
            [propName: string]: any;
        };
        report?: {
            url: string;
            headers: {
                [propName: string]: any;
            };
            [propName: string]: any;
        };
    };
    on?: {
        created?: Function;
        mounted?: Function;
    };
}
declare class WebPet {
    private $;
    private $container;
    private $pet;
    private $message;
    private $msg;
    private $menu;
    private $operate;
    /**
     * 状态
     * default  默认
     * move     移动
     */
    private $status;
    private $pawWrapQueue;
    private $analyticsData;
    private options;
    /**
     * WebPet构造器
     * @param options WebPet配置
     */
    constructor(options?: WebPetOptions);
    /**
     * 创建webPet
     * @param options WebPet配置
     */
    private create;
    /**
     * 初始化WebPet各结构与状态
     */
    private init;
    private chat;
    private checkDictionary;
    private initOperate;
    /**
     * 监听操作区域各功能事件
     * @param $content
     * @param type 切换的类型
     */
    private onContentEvent;
    /**
     * 切换操作区域内容
     * @param type 切换的类型
     */
    private toggleOperateContent;
    /**
     * 根据配置，进行信息处理分发
     * @param value 用户输入的内容
     */
    private initAnswer;
    /**
     * 根据服务端配置，请求拉取消息
     * @param value 用户输入的内容
     */
    private answerFromServer;
    /**
     * 处理消息
     * @param value
     */
    private answerFromBrowser;
    /**
     * 根据配置信息生成对话框
     * param = "你好" || {
     *  text: "你好",
     *  btnList: [
     *      {
     *          type: "",   //  confirm, cancel
     *          text: "确认",
     *          fn: function() {
     *          }
     *      }
     *  ]
     * }
     * @param param 文本或配置
     */
    private message;
    /**
     * 消息框隐藏倒计时
     * @param now 马上关闭
     * @param extend 延长时间
     */
    private closeMessage;
    private hideMessage;
    /**
     * 收集设备信息和性能信息
     */
    private recordData;
    private actionEvent;
    /**
     * 结束，挂载
     */
    private done;
    /**
     * 计算首次出现位置
     */
    private countFirstPosition;
    /**
     * 上报已收集的数据
     */
    private report;
    /**
     * 改变pet状态
     * @param status 状态名称
     */
    private changeStatus;
    /**
     * 事件发布函数
     * @param event 事件名称
     */
    private trigger;
    private firstGreet;
    /**
     * 随机说话
     */
    private randomSay;
    /**
     * 根据类型和关键字，取词说话
     * @param type 触发类型
     * @param key 关键字
     * @param percent 概率
     */
    private initiativeSay;
    private stopMove;
    /**
     * 随机移动
     * @param position 移动的目标位置
     * @param speed 移动速度
     * @param callback 回调
     */
    private randomMove;
    /**
     * 清除脚印移动外壳
     */
    private cleanPawWrap;
    /**
     * 生成脚印路径外壳
     * @param orgin
     * @param target
     */
    private initPawWrap;
    /**
     * 切换显示功能栏
     * @param type
     */
    private toggleOperate;
    /**
     * 切换显示菜单
     * @param type
     */
    private toggleMenu;
    /**
     * 显示webpet
     */
    private show;
    /**
     * 隐藏webpet
     * @param now 马上
     * @param position 隐藏的位置
     */
    private hide;
}
export default WebPet;
//# sourceMappingURL=web-pet.d.ts.map