import { downloadBlob } from '@/lib/download';
import { readRecipe, applyRecipe } from './paintRecipe';
import { useEffect, useRef, useState } from 'react';
import { initEngine } from './Engine';
import './WetPaintApp.css';

export default function WetPaintApp() {
  const initialized = useRef(false);
  const [recipeMessage, setRecipeMessage] = useState('');
  const recipeFile = useRef<HTMLInputElement>(null);
  const [failure, setFailure] = useState(false);

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      // Wait for next frame to ensure DOM is ready
      requestAnimationFrame(() => {
        try {
          initEngine();
        } catch (e) {
          console.error('Engine failed to init', e);
          setFailure(true);
        }
      });
    }
  }, []);

  return (
    <main data-testid="wet-paint-app" id="app">
      <div className="recipe-tools">
        <button
          data-testid="wet-paint-app-download-blob"
          onClick={() =>
            downloadBlob(
              new Blob([JSON.stringify(readRecipe(), null, 2)], { type: 'application/json' }),
              'wet-paint-recipe.json',
            )
          }
        >
          Save recipe
        </button>
        <button data-testid="wet-paint-app-open-recipe" onClick={() => recipeFile.current?.click()}>
          Open recipe
        </button>
        <input
          data-testid="paint-recipe-file"
          ref={recipeFile}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file) return;
            try {
              if (file.size > 50000 || !applyRecipe(JSON.parse(await file.text())))
                throw new Error();
              setRecipeMessage('Recipe applied.');
            } catch {
              setRecipeMessage('Choose a valid Wet Paint recipe under 50 KB.');
            }
          }}
        />
        <span role="status">{recipeMessage}</span>
      </div>
      {failure && (
        <div role="alert" className="engine-failure">
          The painting engine could not start. Reload the page or try a browser with WebGL support.
        </div>
      )}
      <section className="stage" aria-label="梵高方向场实时笔触实验">
        <div id="canvas-mount" title="滚轮缩放画布 · 双击恢复"></div>
        <div id="model-light-control" className="model-light-control" hidden={true}>
          <label htmlFor="model-light-angle">
            <span data-i18n="lightAngle">环境光角度</span>
            <output id="model-light-angle-output">-52°</output>
          </label>
          <input
            data-testid="wet-paint-app-model-light-angle"
            id="model-light-angle"
            type="range"
            min="-180"
            max="180"
            step="1"
            defaultValue="-52"
          />
        </div>
      </section>

      <div
        id="panel-resizer"
        className="panel-resizer"
        role="separator"
        aria-orientation="vertical"
        aria-controls="control-panel"
        aria-valuemin={360}
        aria-valuenow={360}
        tabIndex={0}
        data-i18n-aria-label="resizePanel"
      ></div>

      <aside id="control-panel" className="panel" aria-label="笔触生成属性页">
        <header className="panel-head">
          <div className="panel-title">
            <span className="panel-kicker">Wet Paint Flow</span>
          </div>
          <button
            data-testid="wet-paint-app-language-toggle"
            id="language-toggle"
            className="language-toggle"
            type="button"
            aria-label="Switch to English"
          >
            <span>中</span>
            <span>EN</span>
          </button>
        </header>

        <section id="growth-controls" className="panel-section growth-section">
          <div className="growth-section-head">
            <div>
              <strong data-i18n="growthControl">生长控制</strong>
              <span id="growth-progress">等待生成</span>
            </div>
            <button
              data-testid="wet-paint-app-replay-growth-button"
              id="replay-growth-button"
              className="accent compact-action"
              type="button"
              data-i18n="restartGrowth"
            >
              重新生成
            </button>
          </div>
          <div className="growth-scrubber">
            <div className="growth-scrubber-head">
              <span data-i18n="growthTimeline">生长时间轴</span>
              <output id="growth-time-label" htmlFor="growth-timeline">
                00:00.0 / 00:05.0
              </output>
            </div>
            <div className="growth-scrubber-row">
              <button
                data-testid="wet-paint-app-pause-button"
                id="pause-button"
                className="timeline-toggle"
                type="button"
                aria-pressed="false"
                data-i18n="pause"
              >
                暂停
              </button>
              <input
                data-testid="wet-paint-app-growth-timeline"
                id="growth-timeline"
                type="range"
                min="0"
                max="5"
                step="0.01"
                defaultValue="0"
                aria-label="生长动画时间轴"
                data-i18n-aria-label="growthTimelineAria"
              />
            </div>
          </div>
        </section>

        <section id="source-controls" className="panel-section source-control">
          <div className="section-heading">
            <div>
              <strong data-i18n="source">素材</strong>
            </div>
            <output id="source-mode" className="visually-hidden={true}">
              内置场景
            </output>
          </div>
          <input
            data-testid="wet-paint-app-source-upload"
            id="source-upload"
            className="visually-hidden={true}"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/*,.glb,model/gltf-binary,model/gltf+binary"
          />
          <label id="upload-drop" className="upload-drop" htmlFor="source-upload">
            <span className="upload-icon" aria-hidden="true">
              ＋
            </span>
            <span className="upload-copy">
              <strong data-i18n="importSource">导入图片或 GLB</strong>
              <small data-i18n="localProcessing">JPG / PNG / WebP / GLB · 本地处理</small>
            </span>
          </label>
          <div className="default-geometry-picker" aria-label="默认几何体">
            <div className="default-geometry-heading">
              <strong data-i18n="defaultGeometry">默认几何体</strong>
              <label className="model-analysis-toggle" htmlFor="live-model-analysis">
                <span data-i18n="liveStrokeFollow">实时笔触跟随</span>
                <input
                  data-testid="wet-paint-app-live-model-analysis"
                  id="live-model-analysis"
                  type="checkbox"
                />
                <i aria-hidden="true"></i>
              </label>
            </div>
            <div className="default-geometry-grid">
              <button
                data-testid="paint-sphere"
                type="button"
                data-default-geometry="sphere"
                aria-pressed="false"
              >
                <i aria-hidden="true">●</i>
                <span data-i18n="sphere">球体</span>
              </button>
              <button
                data-testid="paint-cube"
                type="button"
                data-default-geometry="cube"
                aria-pressed="false"
              >
                <i aria-hidden="true">■</i>
                <span data-i18n="cube">立方体</span>
              </button>
              <button
                data-testid="paint-torus"
                type="button"
                data-default-geometry="torus"
                aria-pressed="false"
              >
                <i aria-hidden="true">◎</i>
                <span data-i18n="torus">圆环</span>
              </button>
              <button
                data-testid="paint-knot"
                type="button"
                data-default-geometry="knot"
                aria-pressed="false"
              >
                <i aria-hidden="true">∞</i>
                <span data-i18n="knot">扭结</span>
              </button>
            </div>
            <div className="model-color-row" aria-label="模型颜色">
              <span data-i18n="modelColor">模型颜色</span>
              <div className="model-color-palette">
                <button
                  data-testid="paint-ochre"
                  type="button"
                  data-model-color="#b9783e"
                  aria-label="赭石"
                  title="赭石"
                ></button>
                <button
                  data-testid="paint-blue"
                  type="button"
                  data-model-color="#526d9d"
                  aria-label="群青"
                  title="群青"
                ></button>
                <button
                  data-testid="paint-green"
                  type="button"
                  data-model-color="#66856c"
                  aria-label="鼠尾草绿"
                  title="鼠尾草绿"
                ></button>
                <button
                  data-testid="paint-rose"
                  type="button"
                  data-model-color="#9f5d58"
                  aria-label="陶土红"
                  title="陶土红"
                ></button>
                <button
                  data-testid="paint-sand"
                  type="button"
                  data-model-color="#c8bda7"
                  aria-label="石膏白"
                  title="石膏白"
                ></button>
                <button
                  data-testid="paint-charcoal"
                  type="button"
                  data-model-color="#3e4148"
                  aria-label="炭黑"
                  title="炭黑"
                ></button>
                <label
                  className="model-color-custom"
                  htmlFor="model-color-custom"
                  title="自定义颜色"
                >
                  <input
                    data-testid="wet-paint-app-model-color-custom"
                    id="model-color-custom"
                    type="color"
                    defaultValue="#526d9d"
                    aria-label="自定义模型颜色"
                  />
                  <span aria-hidden="true">＋</span>
                </label>
              </div>
            </div>
          </div>
          <div id="model-source-controls" className="model-source-controls" hidden={true}>
            <div className="model-source-summary">
              <strong id="model-source-name">模型</strong>
              <small id="model-source-meta">—</small>
            </div>
            <div className="model-view-actions" aria-label="模型显示">
              <button
                data-testid="wet-paint-app-model-preview-button"
                id="model-preview-button"
                type="button"
                aria-pressed="false"
                data-i18n="preview3d"
              >
                3D 预览
              </button>
              <button
                data-testid="wet-paint-app-model-paint-button"
                id="model-paint-button"
                type="button"
                aria-pressed="false"
                data-i18n="strokeResult"
              >
                笔触结果
              </button>
            </div>
          </div>
          <details id="scene-library" className="scene-library">
            <summary data-testid="paint-details">
              <span className="scene-picker-copy">
                <strong data-i18n="builtInWorks">内置原作</strong>
                <small data-i18n="elevenWorks">11 幅</small>
              </span>
              <span className="scene-picker-current">
                <b id="scene-picker-label">正在读取…</b>
                <i aria-hidden="true"></i>
              </span>
            </summary>
            <div className="scene-tour-bar">
              <span data-i18n="strokeMorph">作品间笔触变形</span>
              <button
                data-testid="wet-paint-app-scene-tour-toggle"
                id="scene-tour-toggle"
                type="button"
                aria-pressed="false"
                data-i18n="startTour"
              >
                自动巡展
              </button>
            </div>
            <div id="scene-grid" className="scene-grid" role="list" aria-label="内置梵高场景">
              <span className="scene-loading" data-i18n="loadingScenes">
                正在读取场景…
              </span>
            </div>
          </details>
          <div className="source-actions">
            <span id="source-meta" className="visually-hidden={true}">
              正在使用内置场景
            </span>
            <button
              data-testid="wet-paint-app-restore-scene-button"
              id="restore-scene-button"
              className="text-button"
              type="button"
              disabled={true}
              data-i18n="restoreScene"
            >
              恢复内置场景
            </button>
          </div>
        </section>

        <section id="display-controls" className="panel-section layer-section">
          <div className="section-heading">
            <div>
              <strong data-i18n="display">画面显示</strong>
            </div>
          </div>
          <div className="layer-tabs" role="radiogroup" aria-label="画面显示">
            <label>
              <input
                data-testid="wet-paint-app-layer-mode"
                type="radio"
                name="layer-mode"
                defaultValue="5"
                defaultChecked
              />
              <span className="layer-choice brush-choice">
                <i aria-hidden="true"></i>
                <strong data-i18n="brushOnly">纯笔触</strong>
                <small data-i18n="beigeCanvas">米色画布</small>
              </span>
            </label>
            <label>
              <input
                data-testid="wet-paint-app-layer-mode"
                type="radio"
                name="layer-mode"
                defaultValue="3"
              />
              <span className="layer-choice original-choice">
                <i aria-hidden="true"></i>
                <strong id="source-preview-label" data-i18n="original">
                  原图
                </strong>
                <small id="source-preview-hint" data-i18n="noStrokes">
                  不加笔触
                </small>
              </span>
            </label>
            <label>
              <input
                data-testid="wet-paint-app-layer-mode"
                type="radio"
                name="layer-mode"
                defaultValue="0"
              />
              <span className="layer-choice blend-choice">
                <i aria-hidden="true"></i>
                <strong data-i18n="brushAndOriginal">笔触＋原图</strong>
                <small data-i18n="blendedView">融合显示</small>
              </span>
            </label>
            <label>
              <input
                data-testid="wet-paint-app-layer-mode"
                type="radio"
                name="layer-mode"
                defaultValue="1"
              />
              <span className="layer-choice flow-choice">
                <i aria-hidden="true"></i>
                <strong data-i18n="flowSketch">流场手稿</strong>
                <small data-i18n="pencilFlow">铅笔方向线</small>
              </span>
            </label>
          </div>
          <fieldset className="brush-layer-switches">
            <legend data-i18n="brushLayers">笔刷图层</legend>
            <div className="brush-layer-switch-grid">
              <label>
                <input
                  data-testid="paint-layer-0"
                  type="checkbox"
                  data-brush-layer="0"
                  defaultChecked
                />
                <span className="brush-layer-toggle coarse-layer">
                  <i aria-hidden="true"></i>
                  <b data-i18n="coarse">粗层</b>
                  <small data-i18n="structure">结构</small>
                </span>
              </label>
              <label>
                <input
                  data-testid="paint-layer-1"
                  type="checkbox"
                  data-brush-layer="1"
                  defaultChecked
                />
                <span className="brush-layer-toggle medium-layer">
                  <i aria-hidden="true"></i>
                  <b data-i18n="medium">中层</b>
                  <small data-i18n="shaping">塑形</small>
                </span>
              </label>
              <label>
                <input
                  data-testid="paint-layer-2"
                  type="checkbox"
                  data-brush-layer="2"
                  defaultChecked
                />
                <span className="brush-layer-toggle fine-layer">
                  <i aria-hidden="true"></i>
                  <b data-i18n="fine">细层</b>
                  <small data-i18n="texture">纹理</small>
                </span>
              </label>
            </div>
          </fieldset>
        </section>

        <section id="stroke-controls" className="panel-section effect-section">
          <div className="section-heading">
            <div>
              <strong data-i18n="strokeEffects">笔触效果</strong>
            </div>
            <output id="stroke-count" className="visually-hidden={true}">
              —
            </output>
          </div>
          <label className="quality-row quality-row-primary" htmlFor="quality-mode">
            <span data-i18n="previewQuality">预览清晰度</span>
            <select data-testid="wet-paint-app-quality-mode" id="quality-mode" defaultValue="high">
              <option value="balanced" data-i18n="qualityBalanced">
                流畅
              </option>
              <option value="high" data-i18n="qualityHigh">
                高清
              </option>
              <option value="ultra" data-i18n="qualityUltra">
                极致
              </option>
            </select>
          </label>
          <label className="slider-row">
            <span data-i18n="strokeSize">笔触大小</span>
            <output data-output="strokeSize">1.00</output>
            <input
              data-testid="paint-stroke-size"
              data-param="strokeSize"
              type="range"
              min="0.35"
              max="3.2"
              step="0.01"
              defaultValue="1"
            />
          </label>
          <label className="slider-row">
            <span data-i18n="strokeLength">笔触长度</span>
            <output data-output="length">1.48</output>
            <input
              data-testid="paint-length"
              data-param="length"
              type="range"
              min="0.55"
              max="6"
              step="0.01"
              defaultValue="1.48"
            />
          </label>
          <label className="slider-row">
            <span data-i18n="strokeCount">笔触数量</span>
            <output data-output="strokeCountK">14,000</output>
            <input
              data-testid="paint-stroke-count"
              data-param="strokeCountK"
              type="range"
              min="3"
              max="24"
              step="1"
              defaultValue="14"
            />
          </label>
          <label className="slider-row">
            <span data-i18n="paintThickness">颜料厚度</span>
            <output data-output="impasto">0.04</output>
            <input
              data-testid="paint-impasto"
              data-param="impasto"
              type="range"
              min="0"
              max="1.5"
              step="0.01"
              defaultValue="0.04"
            />
          </label>
          <label className="slider-row">
            <span data-i18n="paintDryness">颜料干燥度</span>
            <output data-output="dryness">0.69</output>
            <input
              data-testid="paint-dryness"
              data-param="dryness"
              type="range"
              min="0"
              max="1"
              step="0.01"
              defaultValue="0.69"
            />
          </label>
          <label className="slider-row">
            <span data-i18n="paintViscosity">颜料黏度</span>
            <output data-output="viscosity">0.58</output>
            <input
              data-testid="paint-viscosity"
              data-param="viscosity"
              type="range"
              min="0"
              max="1"
              step="0.01"
              defaultValue="0.58"
            />
          </label>
        </section>

        <section id="output-controls" className="panel-section create-section">
          <div className="section-heading">
            <div>
              <strong data-i18n="generateExport">生成与导出</strong>
            </div>
            <span className="fps-badge visually-hidden={true}">
              <b id="fps">—</b>
            </span>
          </div>
          <div className="actions">
            <div className="export-actions">
              <div className="export-action">
                <button
                  data-testid="wet-paint-app-export-button"
                  id="export-button"
                  className="export-button export-action-button"
                  type="button"
                  data-i18n="exportPng"
                >
                  导出 4K PNG
                </button>
              </div>
              <div className="export-action">
                <button
                  data-testid="wet-paint-app-video-export-button"
                  id="video-export-button"
                  className="export-button export-action-button"
                  type="button"
                  data-i18n="exportVideo"
                >
                  导出生长视频
                </button>
              </div>
            </div>
          </div>
        </section>

        <footer className="signature-credit" aria-label="Creators">
          <div className="signature-creators">
            <a
              data-testid="paint-artist"
              href="https://x.com/ring_hyacinth"
              target="_blank"
              rel="noopener noreferrer"
            >
              Hyacinth
            </a>
            <span aria-hidden="true">&amp;</span>
            <a
              data-testid="paint-author"
              href="https://x.com/simonxxoo"
              target="_blank"
              rel="noopener noreferrer"
            >
              Simon
            </a>
          </div>
          <a
            data-testid="paint-repo"
            className="repository-link"
            href="https://github.com/simonxxooxxoo/wet-paint-flow"
            target="_blank"
            rel="noopener noreferrer"
          >
            github.com/simonxxooxxoo/wet-paint-flow
          </a>
        </footer>

        <div className="runtime-probes" aria-hidden="true">
          <span id="runtime-status">正在准备画布…</span>
          <span id="gbuffer-size">—</span>
          <span id="seed-churn">0.0%</span>
          <span id="field-time">—</span>
          <span id="renderer-name">WebGL2</span>
          <span id="flow-sum">1.00</span>
        </div>
      </aside>
    </main>
  );
}
