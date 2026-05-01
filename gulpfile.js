import gulp from "gulp";
import * as dartSass from "sass";
import gulpSass from "gulp-sass";
import autoprefixer from "gulp-autoprefixer";
import cleanCss from "gulp-clean-css";
import sourcemaps from "gulp-sourcemaps";
import babel from "gulp-babel";
import uglify from "gulp-uglify";
import fileInclude from "gulp-file-include";
import browserSync from "browser-sync";
import plumber from "gulp-plumber";
import notify from "gulp-notify";
import rename from "gulp-rename";
import { deleteAsync } from "del";

const sass = gulpSass(dartSass);
const bs = browserSync.create();

// ============================================
// パス設定
// ============================================
const paths = {
  src: "./src",
  dist: "./dist",
  html: {
    src:   "./src/html/**/*.html",
    ignore: "!./src/html/**/_*.html",
    dist:  "./dist",
  },
  sass: {
    src:  "./src/assets/sass/**/*.scss",
    dist: "./dist/assets/css",
  },
  js: {
    src:  "./src/assets/js/**/*.js",
    dist: "./dist/assets/js",
  },
  images: {
    src:  "./src/assets/images/**/*",
    dist: "./dist/assets/images",
  },
};

// ============================================
// エラー通知
// ============================================
const errorHandler = plumber({
  errorHandler: notify.onError({
    title: "Build Error",
    message: "<%= error.message %>",
  }),
});

// ============================================
// HTML — インクルード処理（@@include）
// ============================================
export function html() {
  return gulp
    .src([paths.html.src, paths.html.ignore])
    .pipe(errorHandler)
    .pipe(
      fileInclude({
        prefix: "@@",
        basepath: "@file",
      })
    )
    .pipe(gulp.dest(paths.html.dist))
    .pipe(bs.stream());
}

// ============================================
// SCSS → CSS コンパイル
// ============================================
export function styles() {
  return gulp
    .src("./src/assets/sass/style.scss")
    .pipe(errorHandler)
    .pipe(sourcemaps.init())
    .pipe(
      sass.sync({
        outputStyle: "expanded",
        silenceDeprecations: ["legacy-js-api"],
      })
    )
    .pipe(autoprefixer())
    .pipe(sourcemaps.write("."))
    .pipe(gulp.dest(paths.sass.dist))
    .pipe(bs.stream());
}

// ============================================
// JavaScript — トランスパイル
// ============================================
export function scripts() {
  return gulp
    .src("./src/assets/js/main.js")
    .pipe(errorHandler)
    .pipe(
      babel({
        presets: ["@babel/preset-env"],
      })
    )
    .pipe(gulp.dest(paths.js.dist))
    .pipe(bs.stream());
}

// ============================================
// 画像コピー
// ============================================
export function images() {
  return gulp
    .src(paths.images.src, { encoding: false })
    .pipe(gulp.dest(paths.images.dist));
}

// ============================================
// distクリア
// ============================================
export async function clean() {
  await deleteAsync([paths.dist]);
}

// ============================================
// ビルド用 CSS 圧縮
// ============================================
export function minifyCss() {
  return gulp
    .src(`${paths.sass.dist}/**/*.css`)
    .pipe(cleanCss())
    .pipe(rename({ suffix: ".min" }))
    .pipe(gulp.dest(paths.sass.dist));
}

// ============================================
// ビルド用 JS 圧縮
// ============================================
export function minifyJs() {
  return gulp
    .src(`${paths.js.dist}/**/*.js`)
    .pipe(uglify())
    .pipe(rename({ suffix: ".min" }))
    .pipe(gulp.dest(paths.js.dist));
}

// ============================================
// Browser-Sync（ローカルサーバー）
// ============================================
function serve(done) {
  bs.init({
    server: {
      baseDir: paths.dist,
    },
    port: 3000,
    open: true,
    notify: false,
  });
  done();
}

// ============================================
// ウォッチ
// ============================================
function watch() {
  gulp.watch("./src/html/**/*.html", html);
  gulp.watch(paths.sass.src, styles);
  gulp.watch(paths.js.src, scripts);
  gulp.watch(paths.images.src, images);
}

// ============================================
// タスク定義
// npx gulp       → 開発モード（watch + browser-sync）
// npx gulp build → 本番ビルド（clean → all → minify）
// ============================================
const develop = gulp.series(
  gulp.parallel(html, styles, scripts, images),
  serve,
  watch
);

const build = gulp.series(
  clean,
  gulp.parallel(html, styles, scripts, images),
  gulp.parallel(minifyCss, minifyJs)
);

export default develop;
export { build };
