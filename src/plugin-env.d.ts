import type { i18n } from "i18next";
import type { Atom, createStore } from "jotai";
import type { ComponentType } from "react";
import type { EntityTable } from "dexie";
import type Dexie from "dexie";

export type * as RadixTheme from "@radix-ui/themes";
export type * as Jotai from "jotai";
import "react";
import "react-dom";

type OmitNever<T> = { [K in keyof T as T[K] extends never ? never : K]: T[K] };


declare interface AnySongData {
	type: string;
}

declare interface LocalSongData extends AnySongData {
	type: "local";
	filePath: string;
}

declare interface NetworkSongData extends AnySongData {
	type: "network";
	url: string;
	headers?: Record<string, string>;
}

declare interface ExtensionContextEventMap {
	/**
	 * 当所有扩展程序都完成了初步脚本加载的操作时触发
	 *
	 * 此回调是扩展程序生命周期中第一个被调用的函数
	 */
	"extension-load": Event;
	/**
	 * 当扩展程序被卸载加载时触发，扩展程序作者可以在此销毁扩展程序资源
	 *
	 * ~~其实考虑到播放器的实际情况可能这个事件永远不会被触发~~
	 *
	 * 此回调是扩展程序生命周期中最后一个被调用的函数
	 */
	"extension-unload": Event;
	/**
	 * 当本插件所处的环境下接收到了来自特定 WebView 窗口的消息时触发
	 */
	"webview-message": CustomEvent<{
		windowId: string;
		message: any;
	}>;
}

/**
 * 当前插件的上下文结构
 */
declare interface PluginContext extends EventTarget {
	/**
	 * 扩展程序接口的版本号，会随着扩展接口更新而递增数字
	 */
	extensionApiNumber: number;
	jotaiStore: ReturnType<typeof createStore>;
	/**
	 * 将插件的本地化字段数据注册到 AMLL Player 的国际化上下文中
	 * 以此为插件的文字提供国际化能力
	 * @param localeData 本地化文字数据
	 */
	registerLocale<T>(localeData: { [langId: string]: T }): void;
	/**
	 * 在任何记载过的需要过的组件注入点中注入自定义 React 组件
	 *
	 * 必须在初始化阶段或事件 `plugin-load` 触发时调用注册，否则组件将不能正确创建显示出来
	 *
	 * 常用的注入点有如下：
	 * - `settings`: 插件独有设置的区域
	 * - `context`: 应用的上下文区域，与各种上下文同级
	 * 
	 * 如需获悉更多注入点，可以在 AMLL Player 源代码中搜索 `ExtensionInjectPoint` 组件的引用。
	 *
	 * @param injectPointName 需要注入到的注入点名称
	 * @param injectComponent 需要注入的 React 组件类
	 */
	registerComponent(
		injectPointName: string,
		injectComponent: ComponentType,
	): void;
	/**
	 * 注册一个 WebView 窗口，以便可以通过 API 打开该窗口，并显示插件提供的内容
	 * @param windowId 窗口 ID，此 ID 需要在所有插件中唯一
	 * @param windowComponent 窗口组件，将会被注入到新窗口的一个 div#root 元素中
	 */
	registerWebViewWindow(
		windowId: string,
		windowComponent: ComponentType,
	): void;
	/**
	 * 打开一个已注册的 WebView 窗口，如果窗口已经被打开则将其聚焦
	 * 在知晓窗口 ID 的情况下，你可以通过这个接口打开其他插件的窗口（前提是插件已经被加载注册窗口）
	 * @param windowId 窗口 ID
	 * @param windowProps 窗口属性，将会作为属性传递给窗口组件
	 */
	openWebViewWindow(windowId: string, windowProps?: Record<string, any>): void;
	/**
	 * 创建 WebView 窗口的 ID
	 * 如果该插件脚本运行在主窗口或者其他和 WebView 窗口无关的环境下则为空字符串
	 */
	webviewWindowId: string;
	/**
	 * 创建 WebView 窗口时传递给窗口组件的属性
	 * 如果该插件脚本运行在主窗口或者其他和 WebView 窗口无关的环境下则为空对象
	 */
	webviewWindowProps: Readonly<Record<string, any>>;
	/**
	 * 注册一个音频源
	 *
	 * 当 AMLL Player 切换到插件提供的歌曲源后，将会让出播放控制权给插件
	 *
	 * 届时插件可以自由控制设置播放状态
	 *
	 * @param idPrefix 音频 ID 的前缀，作为识别插件歌曲源的唯一标识
	 */
	registerPlayerSource(idPrefix: string): void;
	/**
	 * 播放器本身的各个状态，考虑到数据竞争问题，在文档注释中没有明确提及可以修改的内容和时机时不建议直接修改状态的值
	 */
	playerStates: Readonly<any>;
	/**
	 * 歌词组件的各个状态，任何时候均可读取，但只建议在当前正在播放插件提供的歌曲源时设置其状态
	 */
	amllStates: Readonly<any>;
	/**
	 * 开箱即用的歌词解析模块，详情可参考 `@applemusic-like-lyrics/lyric`
	 */
	lyric: typeof import("@applemusic-like-lyrics/lyric");
	/**
	 * 播放器的数据库对象，内有存储播放列表，歌曲曲目，TTML DB 歌词等数据
	 */
	playerDB: Dexie & {
		playlists: EntityTable<any, "id">;
		songs: EntityTable<any, "id">;
		ttmlDB: EntityTable<any, "name">;
	};
	/**
	 * 用于本地化插件显示内容的工具
	 */
	i18n: i18n;

	addEventListener<T extends keyof ExtensionContextEventMap>(
		type: T,
		callback: EventListenerOrEventListenerObject | null,
		options?: AddEventListenerOptions | boolean,
	): void;

	removeEventListener<T extends keyof ExtensionContextEventMap>(
		type: T,
		callback: EventListenerOrEventListenerObject | null,
		options?: AddEventListenerOptions | boolean,
	): void;
}

export type {
	AnySongData,
	LocalSongData,
	NetworkSongData,
	PluginContext,
	ExtensionContextEventMap,
};

declare global {
	namespace globalThis {
		/**
		 * 当前插件的上下文，在插件的整个生命周期中都可以访问，同时也是整个插件的 `this` 属性
		 */
		var extensionContext: Readonly<PluginContext>;

		// AMLL Player 暴露的常用模块
		var Jotai: typeof import("jotai");
		var RadixTheme: typeof import("@radix-ui/themes");
	}
}
