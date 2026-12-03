import { usePreferences } from '../../lib/preferences'
import {
  AlignLeft,
  AtSign,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  Copy,
  FileText,
  Globe,
  GraphStar,
  Highlighter,
  History,
  Lightbulb,
  Link,
  ListMinus,
  MessageCirclePlus,
  Mic,
  ArrowUp,
  PanelLeft,
  Search,
  Slash,
  SquarePen,
  TextSelect,
  X,
} from 'lucide-react'
import { AssistantMark, I, Lights, TabBar, Window } from './kit'
import { PageNav, ReaderToolbar, ToolOrb } from './ReaderBits'

export type AiMode = 'chat' | 'verify'

/** Feature 2: reader + AI assistant panel (features/assistant/widgets). */
export function AssistantMock({ mode }: { mode: AiMode }) {
  const { t } = usePreferences()
  const verify = mode === 'verify'
  return (
    <Window openBottom>
      <div className="k-main">
        <TabBar
          layout="reader"
          assistantOpen
          leading={
            <div className="flex items-center gap-3 self-center pt-2 pr-3 pl-2">
              <Lights />
              <span className="k-ib">
                <I icon={PanelLeft} s={16} />
              </span>
            </div>
          }
          tabs={[{ label: t('注意力与深度工作'), icon: FileText, on: true }]}
        />
        <div className="k-content" style={{ borderTopLeftRadius: 0 }}>
          <div className="k-pane flex-1">
            <ReaderToolbar />
            <div className="k-reader">
              <div className="k-flow" style={{ padding: '14px 60px 0', maxWidth: 680 }}>
                <h3>{t('第二章 注意力与深度工作')}</h3>
                <p>
                  {t('在数字时代，我们的注意力常常被频繁的任务切换打断。研究表明，')}
                  <span className={`ai-sel ${verify ? '' : 'k-sel'}`}>{t('即使是很短暂的切换，也会在大脑中留下注意残留')}</span>
                  {t('，从而降低后续任务的专注水平。')}
                </p>
                <p>
                  <span className={`ai-sel ${verify ? 'k-sel' : ''}`}>{t('频繁切换任务，最多会吃掉 40% 的有效时间。')}</span>
                  {t('每一次切换，大脑都要重新建立上下文，这个过程会持续消耗认知资源。')}
                </p>
                <p>
                  {t('因此，在进行需要深度思考的任务时，尽量减少不必要的干扰，')}<span className="k-hl y">{t('创造一个相对连续的时间段')}</span>
                  {t('，是提升注意力和工作质量的关键。')}
                </p>
                <p>{t('一个简单的做法是：把查邮件、回消息这类零碎事务集中到固定时段处理，其余时间只做一件事。')}</p>
              </div>
              <PageNav page={23} total={186} pct={12} />
              <ToolOrb />
            </div>
          </div>
          <AssistantPanel verify={verify} />
        </div>
      </div>
    </Window>
  )
}

function AssistantPanel({ verify }: { verify: boolean }) {
  const { t } = usePreferences()
  return (
    <aside className="k-asst">
      <div className="k-asst-h">
        <span className="grid size-5 place-items-center rounded-[12px]" style={{ background: 'var(--k-accent-tint)' }}>
          <AssistantMark size={20} id="panel" />
        </span>
        <span className="title">{t('AI 助手')}</span>
        <span className="k-ib" title={t('新对话')}>
          <I icon={MessageCirclePlus} s={15} />
        </span>
        <span className="k-ib" title={t('对话记录')}>
          <I icon={ListMinus} s={15} />
        </span>
        <span className="k-ib" title={t('关闭')}>
          <I icon={X} s={15} />
        </span>
      </div>
      <div className={`relative min-h-0 flex-1 overflow-hidden ${verify ? 'ai-scroll' : ''}`}>
        <div className={`ai-thread top ${verify ? '' : 'is-on'}`}>
          <ChatThread />
        </div>
        <div className={`ai-thread ${verify ? 'is-on' : ''}`}>
          <VerifyThread />
        </div>
      </div>
      <Composer verify={verify} />
    </aside>
  )
}

function UserMessage({ quote, ask }: { quote: string; ask: string }) {
  return (
    <div className="ml-auto flex max-w-[88%] flex-col items-end gap-1.5">
      <div className="k-ctx">
        <I icon={Highlighter} s={12} />
        <span>{quote}</span>
      </div>
      <div className="k-bubble">{ask}</div>
    </div>
  )
}

function Actions() {
  const { t } = usePreferences()
  return (
    <div className="k-actions">
      <span title={t('记笔记')}>
        <I icon={SquarePen} s={13} />
      </span>
      <span title={t('整理成导图')}>
        <I icon={GraphStar} s={13} />
      </span>
      <span title={t('拷贝')}>
        <I icon={Copy} s={13} />
      </span>
      <span title={t('重新生成')}>
        <I icon={History} s={13} />
      </span>
    </div>
  )
}

function ChatThread() {
  const { t } = usePreferences()
  return (
    <>
      <UserMessage quote={t('即使是很短暂的切换，也会在大脑中留下注意残留')} ask={t('这是什么意思？举个生活里的例子')} />
      <div className="k-answer mt-4">
        <div className="k-trace">
          {t('处理了 5 秒')}
          <I icon={ChevronRight} s={12} />
        </div>
        <p>
          <b>{t('一句话：')}</b>{t('你已经换了任务，注意力却还有一部分留在上一件事上。')}
          <span className="k-cite">p.23</span>
        </p>
        <h6>{t('生活里的例子')}</h6>
        <ul>
          <li>{t('回完一条工作消息再读书，脑子里还在想那条消息。')}</li>
          <li>{t('开会前扫了眼邮件，会上一直惦记着没回的那封。')}</li>
        </ul>
        <h6>{t('怎么减轻')}</h6>
        <ul>
          <li>
            {t('同类事情集中处理，给阅读留出整块时间。')}<span className="k-cite">p.24</span>
          </li>
        </ul>
        <Actions />
      </div>
    </>
  )
}

function VerifyThread() {
  const { t } = usePreferences()
  return (
    <>
      <UserMessage quote={t('频繁切换任务，最多会吃掉 40% 的有效时间。')} ask={t('查证这个说法')} />
      <div className="k-answer mt-4">
        <div className="k-trace">
          {t('处理了 18 秒')}
          <I icon={ChevronDown} s={12} />
        </div>
        <div className="k-steps">
          <div className="say">{t('先确认原文语境，再找这个数字的出处。')}</div>
          <div className="do">
            <I icon={TextSelect} s={13} />
            {t('读取所选内容')}
          </div>
          <div className="do">
            <I icon={Search} s={13} />
            {t('联网搜索：任务切换 40% 时间损耗')}
          </div>
          <div className="do">
            <I icon={Globe} s={13} />
            {t('读取网页 · 3 个来源')}
          </div>
        </div>
        <div className="k-verdict">
          <b>{t('部分可靠：')}</b>{t('数字有出处，但 40% 是上限，不是平均值。')}
        </div>
        <ul className="mt-1.5">
          <li>
            {t('出自美国心理学会对任务切换研究的综述。')}<span className="k-cite web">1</span>
          </li>
          <li>
            {t('任务越复杂，切换的时间损耗越大。')}<span className="k-cite web">2</span>
          </li>
          <li>
            {t('书中写的是“最多”，与来源一致。')}<span className="k-cite">p.23</span>
          </li>
        </ul>
        <div className="k-srcrow">
          <span className="k-src">
            <span className="n">1</span>
            <I icon={Globe} s={12} />
            {t('APA · Switching costs')}
          </span>
          <span className="k-src">
            <span className="n">2</span>
            <I icon={FileText} s={12} />
            {t('Rubinstein 等 · 2001')}
          </span>
        </div>
        <Actions />
      </div>
    </>
  )
}

function Composer({ verify }: { verify: boolean }) {
  const { t } = usePreferences()
  return (
    <div className="k-composer">
      <div className="k-chips">
        <span>
          <I icon={Lightbulb} s={13} />
          {t('解释')}
        </span>
        <span>
          <I icon={AlignLeft} s={13} />
          {t('总结')}
        </span>
        <span>
          {t('更多')}
          <I icon={ChevronDown} s={12} />
        </span>
      </div>
      <div className="k-input">
        <div className="ref">
          <I icon={Link} s={12} />
          <span className="flex-none">{t('引用 1 项')}</span>
          <span className="pv">{verify ? t('频繁切换任务，最多会吃掉 40%…') : t('第 23 页 · 注意力与深度工作')}</span>
          <I icon={ChevronDown} s={12} />
        </div>
        <div className="ph">{t('提问…')}</div>
        <div className="bar">
          <span className="b" title={t('引用（@）')}>
            <I icon={AtSign} s={14} />
          </span>
          <span className="b" title={t('快捷指令（/）')}>
            <I icon={Slash} s={14} />
          </span>
          <span className={`b ${verify ? 'web' : ''}`} title={verify ? t('联网') : t('不联网')}>
            <I icon={Globe} s={14} />
            {verify && t('联网')}
          </span>
          <span className="model">
            claude-sonnet-5-5
            <I icon={ChevronsUpDown} s={11} />
          </span>
          <span className="b" title={t('语音输入')}>
            <I icon={Mic} s={14} />
          </span>
          <span className="send" title={t('发送（↵）')}>
            <I icon={ArrowUp} s={15} />
          </span>
        </div>
      </div>
    </div>
  )
}
