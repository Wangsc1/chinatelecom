const fs = require('fs'),
  path = require('path'),
  es = require('esbuild'),
  assert = require('assert/strict'),
  cp = require('child_process');
const files = cp.execSync('git ls-files', {
    encoding: 'utf8'
  }).trim().split('\n'),
  js = new Map();
for (const f of files.filter(x => /\.tsx?$/.test(x))) {
  let out = es.transformSync(fs.readFileSync(f, 'utf8'), {
    jsx: 'automatic',
    format: 'cjs',
    target: 'es2022',
    loader: f.endsWith('x') ? 'tsx' : 'ts'
  });
  assert.equal(out.warnings.length, 0);
  js.set(f, out.code)
}
for (const f of ['index.tsx', 'app_intents.tsx', 'widget.tsx']) assert.equal(es.buildSync({
  entryPoints: [f],
  bundle: true,
  external: ['scripting', 'react/jsx-runtime'],
  write: false,
  jsx: 'automatic',
  target: 'es2022'
}).warnings.length, 0);
console.log('PASS', files.length, 'files;', js.size, 'transformed; 3 entries bundled');
const root = 'china_telecom',
  ak = root + ':accounts',
  kc = i => root + ':auth:' + i,
  ck = i => root + ':cache:data:' + i,
  pw = i => root + ':pwd:' + i;
const st = new Map(),
  key = new Map(),
  filesys = new Map(),
  mods = new Map(),
  jsx = (type, props, key) => ({
    type, key,
    props
  }),
  flush = () => new Promise(r => setImmediate(r));
let mode, screen, dialog, actions, impl, calls, alerts, view, hook, slots, errors, exit, reloads, renames,
  writes;
const date = () => Date.now();
const Storage = {
  get: k => st.get(k),
  set: (k, v) => {
    st.set(k, v);
    return true
  },
  remove: k => st.delete(k)
};
const Keychain = {
  get: k => key.get(k) ?? null,
  set: (k, v) => {
    if (mode === 'false') return false;
    if (mode === 'throw') throw Error('locked');
    key.set(k, v);
    return true
  },
  remove: k => key.delete(k)
};
const FileManager = {
  appGroupDocumentsDirectory: '/group',
  existsSync: k => filesys.has(k),
  readAsStringSync: k => filesys.get(k),
  writeAsStringSync: (k, v) => {
    writes.push(k);
    filesys.set(k, v)
  },
  removeSync: k => filesys.delete(k),
  renameSync: (k, b) => {
    renames++;
    filesys.set(b, filesys.get(k));
    filesys.delete(k)
  }
};
const Dialog = {
  confirm: async () => {
    if (dialog === 'throw') throw Error('UI');
    return dialog
  },
  alert: async x => alerts.push(x)
};
const Widget = {
  parameter: '',
  family: 'systemMedium',
  present: (el, opts) => view = {
    el,
    opts
  },
  reloadAll: () => {
    reloads++
  }
};
const S = new Proxy({
  Widget,
  fetch: async (url, opt) => {
    const b = JSON.parse(opt.body);
    calls.push(b.headerInfos.code);
    return impl(b.headerInfos)
  },
  AppIntentManager: {
    register: c => {
      actions = c;
      return x => x
    }
  },
  AppIntentProtocol: {
    AppIntent: 'intent'
  },
  Navigation: {
    useDismiss: () => () => exit++,
    present: async p => {
      screen = p.element
    }
  },
  Script: {
    metadata: {
      version: require('../script.json').version
    },
    exit() {}
  },
  useObservable: initial => {
    const [instance] = S.useState(() => ({ value: initial, setValue(next) { this.value = next } }))
    return instance
  },
  useRef: x => ({
    current: x
  }),
  useEffect: () => {},
  useState: x => {
    const localSlots = slots,
      i = hook++;
    if (!(i in slots)) slots[i] = typeof x === 'function' ? x() : x;
    return [slots[i], v => {
      localSlots[i] = typeof v === 'function' ? v(localSlots[i]) : v;
      if (typeof v === 'string' && v) errors.push(v)
    }]
  }
}, {
  get: (t, p) => t[p] ?? p
});

function load(f) {
  if (f === 'module/jsencrypt') return require(path.resolve(f + '.js'));
  if (!js.has(f)) f += js.has(f + '.tsx') ? '.tsx' : '.ts';
  if (mods.has(f)) return mods.get(f);
  const m = {
    exports: {}
  };
  const local = x => x === 'scripting' ? S : x === 'react/jsx-runtime' ? {
    jsx,
    jsxs: jsx,
    Fragment: 'Fragment'
  } : load(path.join(path.dirname(f), x));
  new Function('require', 'exports', 'module', 'Storage', 'Keychain', 'FileManager', 'Dialog', js.get(f))(
    local, m.exports, m, Storage, Keychain, FileManager, Dialog)
  mods.set(f, m.exports);
  return m.exports
}
const cfg = load('settings'),
  api = load('telecomApi'),
  renderer = load('widgets/root');
load('index');

function reset(n = 1, cache = {}, interval = 60) {
  st.clear();
  filesys.clear();
  key.clear();
  calls = [];
  errors = [];
  slots = [];
  alerts = [];
  writes = [];
  renames = exit = reloads = hook = 0;
  mode = 'ok';
  dialog = false;
  view = null;
  Widget.family = 'systemMedium';
  Widget.parameter = '1';
  impl = async () => ({
    ok: false,
    status: 503
  });
  st.set(root, {
    refreshInterval: interval,
    cache
  });
  st.set(ak, []);
  for (let i = 1; i <= n; i++) {
    const mobile = '1000000000' + i,
      id = 'id' + i;
    st.get(ak).push({
      id,
      mobile,
      deviceID: '',
      name: 'sim' + i
    });
    key.set(pw(id), 'dummy');
    key.set(kc(id), JSON.stringify({
      mobile,
      token: 'sim' + i
    }))
  }
  return cfg.loadTelecomAccounts()[0]
}
const ok = data => ({
    ok: true,
    text: async () => JSON.stringify(data)
  }),
  body = data => ok({
    responseData: {
      resultCode: '0000',
      data
    }
  }),
  good = (fee = 88) => body({
    balanceInfo: {
      indexBalanceDataInfo: {
        balance: fee
      }
    },
    flowInfo: {
      commonFlow: {
        balance: 1048576, used: 0
      },
      specialAmount: {
        balance: 2097152, used: 0
      }
    },
    voiceInfo: {
      voiceDataInfo: {
        balance: 70,
        used: 30
      }
    }
  });

function seed(acc, minutes = 1) {
  const data = api.convertToCarrierData({
    balanceInfo: {
      indexBalanceDataInfo: {
        balance: 88
      }
    }
  }, acc.mobile, date() - minutes * 60000, acc.id);
  st.set(ck(acc.id), {
    data,
    updatedAt: data.updatedAt,
    mobile: acc.mobile
  })
}

function render(el = screen, fresh = true) {
  hook = 0;
  if (fresh) slots = [];
  return el.type(el.props)
}

function collect(el, type) {
  if (Array.isArray(el)) return el.flatMap(e => collect(e, type));
  if (!el?.props) return [];
  return [...((el.type === type || el.type?.name === type) ? [el.props] : []), ...collect(el.props.children,
    type)]
}
const button = (x, title) => collect(x, 'Button').find(p => p.title === title || p.children?.props?.title ===
    title),
  dest = (x, i) => collect(x, 'NavigationLink').at(i).destination;
async function widget() {
  view = null;
  mods.delete('widget.tsx');
  load('widget');
  await flush();
  assert(view);
  return Math.round((view.opts.reloadPolicy.date - date()) / 60000)
}
const {
  test
} = require('node:test')
const login = () => body({
  loginSuccessResult: {
    token: 'simulation'
  }
})
const success = async h => h.code === 'userLoginNormal' ? login() : good()
const active = () => true

function expand(el) {
  if (Array.isArray(el)) return el.map(expand);
  if (!el?.props) return el;
  return typeof el.type === 'function' ? expand(el.type(el.props)) : expand(el.props.children)
}

test('首页、版本、刷新档位和七种布局', async () => {
  reset(2);
  assert.equal(cfg.APP_VERSION, require('../script.json').version)
  const sections = collect(render(), 'Section');
  assert.equal(sections.length, 3)
  const [preview, time, refresh] = sections[1].children
  assert.equal(sections[1].children.length, 3)
  assert.equal(sections[1].listRowBackground, undefined)
  assert.equal(sections[1].listRowBackground, sections[2].listRowBackground)
  assert(sections[1].children.every(row => row.props.listRowBackground === undefined))
  const labels = [preview.props.children, time.props.label, refresh.props.children]
  assert.deepEqual(labels.map(el => el.props.title), ['预览桌面小组件', '刷新间隔', '立即刷新桌面小组件'])
  const rows = labels.map(el => el.type(el.props))
  assert.deepEqual(rows.map(row => collect(row, 'Image').map(im => im.systemName)), [
    ['rectangle.split.2x1', 'chevron.right'], ['clock', 'chevron.up.chevron.down'], ['arrow.clockwise']
  ])
  assert.deepEqual(rows.map(row => collect(row, 'Image')[0].foregroundStyle.light), ['#4175DF','#D47B18','#079988'])
  assert.deepEqual(rows.map(row => collect(row, 'Image')[0].foregroundStyle.dark), ['#8EAFFF','#F7B564','#4DDAC0'])
  const display = sections[2].children[0]
  assert.equal(collect(display, 'SettingControlLabel')[0].title, '显示方式')
  const style = collect(display, 'Picker')[0]
  assert.equal(style.title, '显示方式')
  assert.equal(style.pickerStyle, 'segmented')
  assert.deepEqual(style.children.map(el => el.props.children), ['剩余', '已用'])
  assert.equal(time.type, 'Menu')
  assert.deepEqual(time.props.children.map(el => el.props.title), ['1小时','2小时','3小时'])
  assert.equal(collect(sections[2].children, 'SettingIconRow')[0].title, '缓存与高级')
  assert.deepEqual(cfg.REFRESH_OPTIONS.map(o => o.value), [60, 120, 180]);
  impl = async h => good(h.token === 'sim1' ? 11 : 22)
  await actions.perform({
    accountId: 'id2'
  });
  assert.equal(calls.length, 2);
  assert.equal(reloads, 1);
  assert.equal(st.get(ck('id2')).data.fee.balance, '22.00');
  const sample = st.get(ck('id1')).data
  for (const family of ['systemSmall', 'systemMedium', 'systemLarge', 'systemExtraLarge',
      'accessoryCircular', 'accessoryRectangular', 'accessoryInline'
    ]) {
    Widget.family = family;
    for (const showRemainRatio of [true, false]) {
      const str = JSON.stringify(expand(renderer.WidgetRoot({
        data: sample,
        ui: {
          showRemainRatio
        }
      })));
      assert(str.includes('11.00'));
      assert(!str.includes('NaN'));
      if (family.startsWith('system')) assert(str.includes('定向'))
    }
  }
})
test('首页不再滑动删除，编辑页删除与重置只有明确确认才执行', async () => {
  for (const entry of ['edit', 'reset'])
    for (const response of [false, 'throw', undefined, true]) {
      const a = reset();
      seed(a);
      dialog = response;
      const home = render();
      assert(!collect(home, 'HStack').some(p => p.trailingSwipeActions))
      const action = entry === 'edit' ? button(render(openEditor(home)),
          '删除此账号').action : button(render(dest(home, -1)), '重置缓存与登录态').action;
      await action();
      await flush();
      const removed = response === true;
      assert.equal(st.get(ak).length, removed && entry !== 'reset' ? 0 : 1);
      assert.equal(key.has(kc(a.id)), !removed);
      assert.equal(st.has(ck(a.id)), !removed);
      assert.equal(key.has(pw(a.id)), entry === 'reset' || !removed)
    }
})
test('旧密码迁移失败时不丢失；不新增明文，旧降级副本可迁移', () => {
  for (const fail of ['throw', 'false']) {
    reset(0);
    st.delete(ak);
    st.set(root, {
      mobile: '10000000001',
      password: 'dummy'
    });
    mode = fail;
    assert.throws(() => cfg.loadTelecomAccounts(), /Keychain/);
    assert.equal(st.get(root).password, 'dummy');
    assert(!st.has(ak));
    assert(![...st.keys()].some(k => k.includes('kc_fallback')));
    mode = 'ok';
    assert.equal(cfg.loadTelecomAccounts()[0].password, 'dummy');
    assert(!('password' in st.get(root)))
  }
  const a = reset();
  const fb = root + ':kc_fallback:' + pw(a.id);
  key.delete(pw(a.id));
  st.set(fb, 'old');
  mode = 'throw';
  assert.equal(cfg.loadTelecomAccounts()[0].password, '');
  assert(st.has(fb));
  mode = 'ok';
  assert.equal(cfg.loadTelecomAccounts()[0].password, 'old');
  assert(!st.has(fb))
})
test('保存和验证失败不覆盖；原页修正重试只创建一个账号', async () => {
  reset(0);
  const page = dest(render(), 0);
  const form = render(page);
  collect(form, 'LabeledInputRow')[0].onChanged('10000000001');
  collect(form, 'LabeledInputRow')[1].onChanged('dummy');
  const save = () => button(render(page, false), '保存并测试连接').action();
  await save();
  assert.equal(st.get(ak).length, 0);
  assert.equal(exit, 0);
  assert.match(errors.at(-1), /503/);
  impl = success;
  await save();
  assert.equal(st.get(ak).length, 1);
  assert.equal(exit, 1)
  const a = reset();
  seed(a);
  const old = key.get(kc(a.id));
  await button(render(openEditor(render())), '保存并测试连接').action();
  assert.equal(exit, 0);
  assert.equal(key.get(kc(a.id)), old);
  assert(st.has(ck(a.id)));
  assert.deepEqual(calls, ['userLoginNormal'])
  impl = success;
  const changed = {
    ...a,
    password: 'different'
  };
  mode = 'false';
  await assert.rejects(api.verifyAndSaveAccount(changed, active), /服务密码/);
  mode = 'ok';
  assert.equal(cfg.loadTelecomAccounts()[0].password, 'dummy');
  const put = Storage.set;
  Storage.set = (k, v) => k === ak ? false : put(k, v);
  try {
    await assert.rejects(api.verifyAndSaveAccount(changed, active), /账号列表/)
  } finally {
    Storage.set = put
  }
  assert.equal(cfg.loadTelecomAccounts()[0].password, 'dummy');
  assert.equal(key.get(kc(a.id)), old)
})
test('迟到的登录与查询不能重建已删账号、已重置凭据或覆盖新密码测试', async () => {
  for (const op of ['delete', 'reset', 'edit']) {
    const a = reset();
    key.delete(kc(a.id));
    let release;
    impl = async h => h.code === 'userLoginNormal' ? new Promise(r => release = r) : good(95);
    const pending = api.loadAccountCarrierData(a);
    if (op === 'delete') {
      cfg.removeTelecomAccount(a);
      api.clearAccountCache(a.id, true)
    } else if (op === 'reset') api.clearAllTelecomCache(true);
    else {
      impl = success;
      await api.verifyAndSaveAccount({
        ...a,
        password: 'different'
      }, active);
      assert.equal(cfg.loadTelecomAccounts()[0].password, 'different');
      assert.equal(calls.filter(x => x === 'userLoginNormal').length, 2)
    }
    release(login());
    assert.equal((await pending).decision, 'invalidated');
    if (op === 'edit') assert.equal(st.get(ck(a.id)).data.fee.balance, '88.00');
    else {
      assert(!key.has(kc(a.id)));
      assert(!st.has(ck(a.id)));
      assert.equal(filesys.size, 0)
    }
  }
})
test('异常回包不删 Token、不写零；真实零和明确失效重登正常', async () => {
  for (const response of [{
      ok: false,
      status: 503
    }, {
      ok: false,
      status: 403
    }, ok({}), ok({
      responseData: {
        resultCode: 'BUSY',
        resultDesc: '系统繁忙'
      }
    }), ok({
      responseData: {
        resultCode: '0000'
      }
    }), body({}), body({
      balanceInfo: {
        indexBalanceDataInfo: {
          balance: '--'
        }
      }
    })]) {
    const a = reset();
    seed(a, 80);
    impl = async () => response;
    const r = await api.loadAccountCarrierData(a);
    assert.equal(r.decision, 'stale_fallback');
    assert.equal(r.data.fee.balance, '88.00');
    assert.equal(calls.length, 1);
    assert(key.has(kc(a.id)))
  }
  const a = reset();
  impl = async h => h.token === 'sim1' ? ok({
    responseData: {
      resultCode: '9999',
      resultDesc: '登录失效'
    }
  }) : h.code === 'userLoginNormal' ? login() : good(0);
  assert.equal((await api.loadAccountCarrierData(a)).data.fee.balance, '0.00');
  assert.equal(calls.length, 3);
  assert.equal(JSON.parse(key.get(kc(a.id))).token, 'simulation')
})
test('仅缓存不联网、不误报最新，未解锁也能读取有效快照', async () => {
  for (const minutes of [1, 300]) {
    const a = reset(1, {
      mode: 'cache_only'
    });
    seed(a, minutes);
    key.delete(pw(a.id));
    await button(render(), '立即刷新桌面小组件').action();
    await flush();
    assert.match(alerts.at(-1).title, /未联网/);
    assert.match(alerts.at(-1).message, new RegExp(minutes + ' 分钟前'));
    assert.equal((await api.refreshAllAccounts()).okCount, 0);
    assert.equal(await widget(), 60);
    await assert.rejects(api.verifyAndSaveAccount(a, active), /仅缓存/);
    assert.equal(calls.length, 0)
  }
})
test('关缓存不写；仅网络手动重载去重；损坏或跨号主槽改读有效备份', async () => {
  let a = reset(1, {
    enabled: false
  });
  impl = success;
  await actions.perform({
    accountId: a.id
  });
  assert.equal(calls.length, 0);
  await widget();
  assert.equal(calls.length, 1);
  assert(!st.has(ck(a.id)));
  assert.equal(filesys.size, 0)
  a = reset(1, {
    mode: 'network_only'
  });
  impl = success;
  await actions.perform({
    accountId: a.id
  });
  await widget();
  assert.equal(calls.length, 1);
  assert.equal(renames, 1);
  await api.loadAccountCarrierData(a, {
    forceRefresh: true
  });
  assert.equal(renames, 2);
  st.delete(ck(a.id));
  st.get(root).cache.mode = 'cache_only';
  const path = '/group/ct_data_id1.json',
    bak = '/group/ct_data_id1.bak.json';
  const env = JSON.parse(filesys.get(path));
  for (const bad of [{
      ...env,
      data: {
        fee: {
          balance: '0'
        }
      }
    }, {
      ...env,
      mobile: 'wrong'
    }, {
      ...env,
      updatedAt: Date.now() + 60000
    }, {
      ...env,
      data: {
        ...env.data,
        accountId: 'other'
      }
    }]) {
    filesys.set(path, JSON.stringify(bad));
    assert.equal((await api.loadAccountCarrierData(a)).data.fee.balance, '88.00')
  };
  filesys.delete(bak);
  assert.equal((await api.loadAccountCarrierData(a)).decision, 'cache_only_miss')
})
test('按成功时间调度，网络错误与密码错误分开处理', async () => {
  let a = reset();
  seed(a, 50);
  assert.equal(await widget(), 10);
  assert.equal(calls.length, 0);
  a = reset(1, {}, 180);
  seed(a, 140);
  assert.equal(await widget(), 40);
  a = reset();
  seed(a, 59);
  assert.equal(await widget(), 15);
  assert(key.has(kc(a.id)));
  a = reset();
  key.delete(kc(a.id));
  impl = async () => ok({
    responseData: {
      resultCode: 'DENIED',
      resultDesc: '密码错误'
    }
  });
  assert.equal(await widget(), 60)
})
test('通用、定向、汇总加明细与负余额', () => {
  const dir = {
      title: '国内定向流量',
      leftTitleHh: '0 MB', rightTitleHh: '1GB'
    },
    commonFlow = {
      balance: 1048576, used: 0
    },
    specialAmount = {
      balance: 1048576, used: 0
    };
  for (const flowInfo of [{
      specialAmount
    }, {
      flowList: [dir]
    }, {
      commonFlow,
      flowList: [dir]
    }, {
      commonFlow,
      specialAmount,
      flowList: [dir]
    }]) {
    const data = api.convertToCarrierData({
      balanceInfo: {
        indexBalanceDataInfo: {
          balance: -3,
          arrear: 3
        }
      },
      flowInfo
    });
    assert.equal(data.flow.total, flowInfo.commonFlow ? 1024 : 0);
    assert.equal(data.otherFlow.total, 1024);
    assert.equal(data.fee.balance, '-3.00')
  }
})
test('同名、尾号、全角序号及兜底时长档位', () => {
  reset(2, {
    maxStaleMinutes: 60
  }, 180);
  const ac = cfg.loadTelecomAccounts();
  ac.forEach(a => a.name = 'shared');
  assert.equal(cfg.resolveAccountForWidget(ac, 'shared').reason, 'ambiguous');
  assert.equal(cfg.resolveAccountForWidget(ac, '２').account.id, 'id2');
  assert.equal(cfg.resolveAccountForWidget(ac, '0002').account.id, 'id2');
  assert.equal(cfg.resolveAccountForWidget(ac, '+86 100-0000-0001').account.id, 'id1');
  const picker = collect(render(dest(render(), -1)), 'Picker').at(-1);
  assert.equal(picker.value, 180);
  assert.equal(picker.children[0].props.tag, 180)
})
test("单号和多号意图共享 7500ms 硬截止，响应体 5 秒上限", async t => {
  const original = [Date.now, global.setTimeout, global.clearTimeout];
  t.after(() => {
    [Date.now, global.setTimeout, global.clearTimeout] = original
  });
  let now = Date.now(),
    seq = 0;
  const q = new Map();
  Date.now = () => now;
  global.setTimeout = (f, d) => {
    q.set(++seq, {
      at: now + d,
      f
    });
    return seq
  };
  global.clearTimeout = i => q.delete(i);
  async function step(ms) {
    const end = now + ms;
    await flush();
    while (q.size) {
      const [i, t] = [...q.entries()].sort((a, b) => a[1].at - b[1].at)[0];
      if (t.at > end) break;
      now = t.at;
      q.delete(i);
      t.f();
      await flush()
    }
    now = end;
    await flush()
  }
  for (const count of [1, 2, 5]) {
    const a = reset(count);
    impl = async h => {
      if (h.code === 'userLoginNormal') return login();
      if (h.token === 'simulation') return {
        ok: true,
        text: () => new Promise(() => {})
      };
      if (h.token !== 'sim1') return good();
      return new Promise(r => setTimeout(() => r(ok({
        responseData: {
          resultCode: '9999',
          resultDesc: '登录失效'
        }
      })), 4000))
    };
    const initial = api.loadAccountCarrierData(a, {
      forceRefresh: true
    });
    const intent = actions.perform({
      accountId: a.id
    });
    await step(7499);
    assert.equal(reloads, 0);
    await step(1);
    assert.equal(reloads, 1);
    await intent;
    await step(1500);
    await initial;
    assert.equal(calls.length, count === 2 ? 4 : 3);
    assert.equal(reloads, 1)
  }
  const a = reset();
  impl = async () => ({
    ok: true,
    text: () => new Promise(() => {})
  });
  const x = api.loadAccountCarrierData(a);
  await step(5000);
  assert.equal((await x).decision, 'network_fail');
  assert(key.has(kc(a.id)));
  assert.equal(calls.length, 1)
})
test('账号索引中断与凭据回读失败时保留旧版配置，恢复后只迁移一次', () => {
  for (const fail of ['index', 'readback']) {
    reset(0)
    st.delete(ak)
    st.set(root, { mobile: '10000000001', password: 'legacy', refreshInterval: 120 })
    const put = Storage.set, get = Keychain.get
    if (fail === 'index') Storage.set = (k, value) => k === ak ? false : put(k, value)
    else Keychain.get = () => null
    try {
      assert.throws(() => cfg.loadTelecomAccounts(), /账号列表|Keychain/)
      assert.equal(st.get(root).password, 'legacy')
    } finally {
      Storage.set = put
      Keychain.get = get
    }
    assert.equal(cfg.loadTelecomAccounts()[0].password, 'legacy')
    assert.equal(cfg.loadTelecomAccounts().length, 1)
    assert.equal(st.get(root).refreshInterval, 120)
    assert.equal(st.get(root).password, undefined)
  }
})

test('重命名和备用槽写入都失败时仍能读取上一次有效文件', async () => {
  const a = reset()
  impl = () => good(42)
  await api.loadAccountCarrierData(a)
  const rename = FileManager.renameSync, write = FileManager.writeAsStringSync
  FileManager.renameSync = () => { throw Error('rename failed') }
  FileManager.writeAsStringSync = (k, value) => {
    if (k.endsWith('.json')) throw Error('write failed')
    write(k, value)
  }
  try {
    impl = () => good(66)
    await api.loadAccountCarrierData(a, { forceRefresh: true })
    st.delete(ck(a.id))
    st.get(root).cache.mode = 'cache_only'
    assert.equal((await api.loadAccountCarrierData(a)).data.fee.balance, '42.00')
    assert.equal(filesys.size, 1)
  } finally {
    FileManager.renameSync = rename
    FileManager.writeAsStringSync = write
  }
})

function pager(home) {
  return collect(collect(home, 'Section')[0].children, 'ScrollView')[0]
}

function cardButton(home) {
  const view = pager(home)
  return view.children.props.children.find(el => el.key === view.scrollPosition.value).props
}

function accountCard(home) {
  return cardButton(home).children
}

function openEditor(home) {
  const {path} = home.props
  assert.deepEqual(path.value, [])
  cardButton(home).action()
  assert.equal(path.value.length, 1)
  const route = collect(home, 'Form')[0].navigationDestination
  assert.equal(route.type, 'NavigationDestination')
  return route.props.children(path.value[0])
}

function checkEditor(home, id) {
  const editor = openEditor(home)
  assert.equal(editor.type.name, 'AccountEditPage')
  assert.equal(editor.props.account.id, id)
  editor.props.onClose()
  assert.deepEqual(home.props.path.value, [])
}

function usagePanel(page) {
  const panel = accountCard(page).props.children[1].props.children
  assert.equal(panel.type.name, 'UsagePanel')
  return panel.type(panel.props)
}

// 模拟宿主在原生滚动时回传的页 ID；不在测试桩里重写系统手势识别器。
function pageChanged(home, id) {
  pager(home).scrollPosition.onChanged(id)
}

test('看板顶部只显示数量、版本和添加入口；零个或单个账号不绑定滑动', () => {
  for (const n of [0, 1, 2, 5]) {
    reset(n)
    const home = render(), sections = collect(home, 'Section'), top = sections[0].header
    assert.equal(collect(top, 'Text')[0].children, `${n} 个电信账号  ·  v${cfg.APP_VERSION}`)
    assert.equal(collect(top, 'ScrollView').length, 0)
    assert.equal(collect(top, 'Button').length, 0)
    assert.equal(collect(top, 'NavigationLink').length, n ? 1 : 0)
    assert.equal(sections.at(-1).footer, undefined)
    assert.equal(sections[1].header.props.children, '桌面小组件')
    if (!n) assert.equal(dest(home, 0).props.account, undefined)
    if (!n) assert.equal(pager(home), undefined)
    else {
      assert.equal(pager(home).scrollDisabled, n === 1)
      assert.equal(pager(home).children.props.children.length, n)
      for (const row of accountCard(home).props.children) {
        assert(!row.props.trailingSwipeActions && !row.props.simultaneousGesture && !row.props.onDragGesture)
      }
    }
  }
})

test('原生横向分页：首尾、无效页、连续翻页和反向切换不删除、不联网、不进入编辑', () => {
  reset(3)
  dialog = true
  let home = render()
  function move(value, expected) {
    pageChanged(home, value)
    home = render(screen, false)
    assert.deepEqual(home.props.path.value, [])
    assert.equal(pager(home).scrollPosition.value, expected)
    checkEditor(home, expected)
    const heading = collect(home, 'Section')[1].header
    assert.equal(heading.props.children, '桌面小组件')
    assert.equal(collect(heading, 'Button').length, 0)
  }
  move(null, 'id1')
  move('id0', 'id1')
  move('id1', 'id1')
  move('id2', 'id2')
  move('id3', 'id3')
  move('id4', 'id3')
  move(null, 'id3')
  move('id2', 'id2')
  move('id1', 'id1')
  assert.equal(cfg.loadTelecomAccounts().length, 3)
  assert.equal(calls.length, 0)
  assert.equal(reloads, 0)
})

test('看板切换双账号、切换用量口径与间隔，七种预览默认选中当前号码', async t => {
  reset(2)
  const [first, second] = cfg.loadTelecomAccounts()
  impl = async h => h.token === 'sim1' ? good(34) : body({
    balanceInfo: { indexBalanceDataInfo: { balance: 76 } },
    flowInfo: { commonFlow: { balance: 3145728, used: 1048576 } },
    voiceInfo: { voiceDataInfo: { balance: 80, used: 20 } },
  })
  let page = render()
  const redraw = () => { page = render(screen, false) }
  assert.match(JSON.stringify(expand(accountCard(page))), /暂无快照/)
  assert.equal(calls.length, 0)
  await button(page, '立即刷新桌面小组件').action()
  await flush()
  redraw()
  assert.equal(calls.length, 2)
  assert.match(JSON.stringify(expand(accountCard(page))), /¥34.00/)
  const header = collect(page, 'Section')[0].header
  assert.equal(dest(header, 0).props.account, undefined)
  checkEditor(page, first.id)
  pageChanged(page, 'id2')
  redraw()
  checkEditor(page, second.id)
  const text = JSON.stringify(expand(accountCard(page)))
  assert.match(text, /¥76.00/)
  assert.match(text, /3 GB/)
  assert.doesNotMatch(text, /定向|¥34.00|10000000002|dummy/)
  const bars = collect(usagePanel(page), 'LinearBar')
  assert.deepEqual(bars.map(x => x.ratio), [0.75, 0.8])
  assert.deepEqual(bars.map(x => x.tint.light), ['#4175DF', '#079988'])
  collect(page, 'Picker').find(p => p.title === '显示方式').onChanged('used')
  redraw()
  assert.equal(cfg.loadChinaTelecomSettings().showRemainRatio, false)
  assert.match(JSON.stringify(expand(accountCard(page))), /1 GB/)
  assert.match(JSON.stringify(expand(accountCard(page))), /20 分钟/)
  button(page, '2小时').action()
  redraw()
  assert.equal(cfg.loadChinaTelecomSettings().refreshInterval, 120)
  assert.equal(calls.length, 2)
  const top = collect(page, 'Form')[0].toolbar.primaryAction
  assert.deepEqual(collect(top, 'Button').map(b => b.systemImage), ['arrow.clockwise'])
  assert.equal(page.props.preferredColorScheme, undefined)
  const previews = []
  Widget.preview = async opts => previews.push(opts)
  t.after(() => { delete Widget.preview })
  const preview = button(page, '预览桌面小组件')
  preview.action()
  await flush()
  assert.deepEqual(previews.map(o => o.family), ['systemSmall'])
  const choices = collect(preview.contextMenu.menuItems, 'Button')
  assert.equal(choices.length, 7)
  for (const option of choices) {
    option.action()
    await flush()
  }
  assert.deepEqual(previews.slice(1).map(o => o.family), ['systemSmall', 'systemMedium', 'systemLarge',
    'systemExtraLarge', 'accessoryCircular', 'accessoryRectangular', 'accessoryInline'])
  for (const {parameters} of previews) {
    const value = parameters.options[parameters.default]
    assert.equal(cfg.resolveAccountForWidget([first, second], value).account.id, second.id)
  }
})

test('看板遵守缓存策略，关闭缓存仍可见本轮结果，清理后不复用旧数据', async () => {
  for (const cache of [{enabled:false}, {mode:'network_only'}, {mode:'auto'}, {mode:'cache_only'}]) {
    const a = reset(1, cache)
    seed(a, 300)
    const home = render()
    const hidden = cache.enabled === false || cache.mode === 'network_only'
    assert.equal(JSON.stringify(expand(home)).includes('旧快照'), !hidden)
    assert.equal(calls.length, 0)
    impl = () => good(28)
    await button(home, '立即刷新桌面小组件').action()
    await flush()
    assert.equal(calls.length, cache.mode === 'cache_only' ? 0 : 1)
    assert.equal(JSON.stringify(expand(render(screen, false))).includes('¥28.00'), cache.mode !== 'cache_only')
    if (cache.enabled === false) assert.equal(st.get(ck(a.id)).data.fee.balance, '88.00')
    api.clearAllTelecomCache(false)
    dest(home, -1).props.onChanged(cfg.loadChinaTelecomSettings())
    assert.match(JSON.stringify(expand(render(screen, false))), /暂无快照/)
  }
})

function checkDesktopBackground(bg, width, height) {
  assert.equal(bg.light, '#FFFFFF')
  const style = bg.dark
  assert.deepEqual(style.gradient, [{color:'#244A6E', location:0}, {color:'#071623', location:1}])
  const dx = (style.endPoint.x - style.startPoint.x) * width
  const dy = (style.endPoint.y - style.startPoint.y) * height
  assert(dx > 0 && Math.abs(dx - dy) < 1e-8)
  const at = (x, y) => ((x - style.startPoint.x * width) * dx + (y - style.startPoint.y * height) * dy) / (dx*dx + dy*dy)
  assert(Math.abs(at(0,0)) < 1e-8)
  assert(Math.abs(at(width,height) - 1) < 1e-8)
}

test('蓝潮各尺寸的刷新目标、进度、透明背景和锁屏数据取舍', async t => {
  const a = reset()
  impl = () => good()
  const {data} = await api.loadAccountCarrierData(a)
  t.after(() => { delete Widget.isBlurMode; delete Widget.displaySize })
  function mount(el) {
    if (Array.isArray(el)) return el.map(mount)
    if (!el?.props) return el
    if (typeof el.type === 'function') return mount(el.type(el.props))
    return { type: el.type, props: { ...el.props, children: mount(el.props.children) } }
  }
  for (const family of ['systemSmall','systemMedium','systemLarge','systemExtraLarge',
    'accessoryInline','accessoryCircular','accessoryRectangular']) {
    Widget.family = family
    const sizes = {systemSmall:[141,141], systemMedium:[292,141], systemLarge:[292,311], systemExtraLarge:[715,342]}
    const [width,height] = sizes[family] || [150,64]
    Widget.displaySize = {width,height}
    for (const remaining of [false, true]) {
      const tree = () => mount(renderer.WidgetRoot({data, ui: {showRemainRatio:remaining}}))
      const node = tree(), text = JSON.stringify(expand(node))
      assert.match(text, remaining ? /1 GB/ : /0 MB/)
      if (family.startsWith('accessory')) {
        assert.equal(node.props.widgetBackground, undefined)
        assert.equal(node.props.background, undefined)
        assert.equal(collect(node, 'SVG').length, 0)
        assert.doesNotMatch(text, /2 GB|定向/)
        assert.equal(collect(node, 'Button').length, 0)
        continue
      }
      const buttons = collect(node, 'Button')
      assert.equal(buttons.length, 1)
      assert.equal(buttons[0].intent.accountId, a.id)
      assert.equal(buttons[0].buttonStyle, 'plain')
      const label = buttons[0].children
      assert.deepEqual(label.props.frame, {width:76, height:44, alignment:'bottomTrailing'})
      assert.deepEqual(buttons[0].contentShape, {kind:'interaction', shape:'rect'})
      assert.deepEqual(label.props.contentShape, {kind:'interaction', shape:'rect'})
      const [glyph] = collect(label, 'Image'), [stamp] = collect(label, 'Text')
      assert.equal(glyph.systemName, 'arrow.triangle.2.circlepath')
      assert.deepEqual(glyph.frame, {width:12,height:12})
      assert.equal(glyph.font, 9)
      assert.equal(stamp.font, 9)
      assert.equal(stamp.children, data.updateTime)
      assert.equal(stamp.monospacedDigit, true)
      const accountBg = collect(load('theme').AccountBackdrop(), 'Rectangle')[0].fill
      assert.deepEqual(accountBg.light.gradient.map(s => s.color), ['#102C66','#195FD0'])
      assert.deepEqual(accountBg.dark.gradient.map(s => s.color), ['#101D39','#1B427C'])
      const bg = node.props.widgetBackground
      checkDesktopBackground(bg, width, height)
      assert.equal(node.props.alignment, 'bottomTrailing')
      const [content, footer] = node.props.children
      const source = collect(load('theme').AccountBackdrop(), 'SVG')[0].code
      assert.equal(node.props.background, undefined)
      assert.equal(collect(node, 'EnvironmentValuesReader').length, 0)
      assert.equal(collect(node, 'SVG').length, 1)
      assert.notEqual(collect(node, 'SVG')[0].code, source)
      assert.deepEqual(collect(node, 'SVG')[0].code, load('theme').TelecomLogo({}).props.code)
      const status = mount(renderer.WidgetStatusCard({title:'测试', message:'暂无数据'}))
      assert.deepEqual(status.props.widgetBackground, bg)
      assert(!collect(status, 'SVG').some(p => p.code === source))
      assert(collect(node,'Text').some(p => p.foregroundStyle === load('theme').FG))
      assert(!collect(node,'VStack').some(v => v.background?.type.name === 'Tide'))
      for (const mode of ['isBlurMode','isTransparentMode','isTransparentBackground']) {
        Widget[mode] = true
        try {
          const transparent = tree()
          assert.equal(transparent.props.widgetBackground, undefined)
          assert.equal(transparent.props.background, undefined)
          assert(!collect(transparent, 'SVG').some(p => p.code === source))
          assert(!collect(transparent,'VStack').some(v => v.background?.type.name === 'Tide'))
          assert.deepEqual(collect(collect(transparent,'Button')[0].children,'Image')[0].foregroundStyle,
            {light:'#60737D',dark:'#A7BAC3'})
        } finally { delete Widget[mode] }
      }
      assert.deepEqual(glyph.foregroundStyle, {light:'#60737D',dark:'#A7BAC3'})
      assert.deepEqual(stamp.foregroundStyle, glyph.foregroundStyle)
      assert.equal(content.props.padding.bottom, 14)
      assert.equal(collect(content, 'Button').length, 0)
      assert.equal(footer.type, 'Button')
      assert.deepEqual(collect(footer, 'HStack')[0].padding, {trailing:11,bottom:6})
      assert.match(text, remaining ? /70 分钟/ : /30 分钟/)
      if (family === 'systemSmall') {
        assert.match(text, /0001/)
        const top = collect(content, 'HStack')[0]
        const [tail, badge] = collect(top.children, 'Text')
        assert.equal(tail.children, '0001')
        assert.equal(badge.children, remaining ? '套餐剩余' : '套餐已用')
        assert.equal(badge.lineLimit, 1)
        assert.equal(badge.background.type, 'RoundedRectangle')
        assert.equal(badge.foregroundStyle, load('theme').desktopPalette().badge)
        assert.equal(badge.background.props.fill, load('theme').desktopPalette().badgeFill)
      }
      const bars = collect(content, 'ZStack').filter(p => p.alignment === 'leading').map(p => {
        const [track, fill] = collect(p.children, 'Capsule')
        assert.deepEqual(track.fill, {light:'#E5ECEE', dark:'#32454E'})
        assert.equal(fill.scaleEffect.anchor, 'leading')
        assert.equal(fill.scaleEffect.y, 1)
        assert.equal(p.frame.minHeight, family === 'systemSmall' ? 3 : 4)
        return {value:fill.scaleEffect.x, tint:fill.fill}
      })
      assert.deepEqual(bars.map(p => p.value), remaining ? [1,1,0.7] : [0,0,0.3])
      assert.deepEqual(bars.map(p => p.tint.light), ['#079988', '#079988', '#4175DF'])
      assert.deepEqual(bars.map(p => p.tint.dark), ['#4DDAC0', '#4DDAC0', '#8EAFFF'])
      if (family === 'systemLarge' || family === 'systemExtraLarge') {
        assert.deepEqual(collect(content, 'Gauge').map(({value, tint}) => ({value, tint})), bars)
        assert.equal(content.props.children.type, family === 'systemExtraLarge' ? 'HStack' : 'VStack')
      }
    }
  }
})

test('添加及编辑页主按钮独立占满整行，验证中禁用，失败后可继续操作', async () => {
  for (const n of [0, 1]) {
    reset(n)
    const home = render()
    const page = n ? openEditor(home) : dest(home, 0)
    const form = render(page)
    const sections = collect(form, 'Section')
    assert.equal(collect(form, 'BlueHeader').length, 0)
    assert.equal(sections[0].header.props.children, '登录凭据')
    assert.deepEqual(collect(sections[0].children, 'LabeledInputRow').map(row => row.label),
      ['手机号码', '服务密码', '备注名称', '设备 ID'])
    const saveSection = sections.find(s => button(s.children, '保存并测试连接'))
    assert.equal(collect(saveSection.children, 'Button').length, 1)
    assert.equal(!!button(form, '删除此账号'), n === 1)
    const save = button(form, '保存并测试连接')
    assert.equal(save.listRowInsets, 0)
    assert.equal(save.contentShape, 'rect')
    const label = save.children.type(save.children.props)
    assert.equal(label.props.frame.maxWidth, 'infinity')
    assert.equal(label.props.frame.alignment, 'center')
    assert.equal(label.props.frame.minHeight, 50)
    assert.equal(label.props.background.props.fill, '#1667F0')
    assert.equal(collect(label, 'Image')[0].systemName, 'checkmark.shield.fill')
    if (!n) {
      collect(form, 'LabeledInputRow')[0].onChanged('10000000001')
      collect(form, 'LabeledInputRow')[1].onChanged('dummy')
    }
    const pending = button(render(page, false), '保存并测试连接').action()
    const busy = render(page, false)
    assert.equal(button(busy, '验证并刷新中…').disabled, true)
    if (n) assert.equal(button(busy, '删除此账号').disabled, true)
    await pending
    const retry = render(page, false)
    assert.equal(button(retry, '保存并测试连接').disabled, false)
    assert.match(collect(retry, 'StatusNotice')[0].text, /503/)
  }
})

test('两张完整卡片同时在轨道上，各占一屏；翻页、刷新、切换比例均保留页标识及圆角', async () => {
  reset(2)
  impl = () => good()
  let page = render()
  function check(id) {
    page = render(screen, false)
    const viewport = pager(page)
    assert.equal(viewport.axes, 'horizontal')
    assert.equal(viewport.scrollTargetBehavior, 'paging')
    assert.equal(viewport.scrollPosition.anchor, 'center')
    assert.equal(viewport.scrollPosition.value, id)
    assert.equal(viewport.scrollIndicator, 'hidden')
    assert.deepEqual(viewport.clipShape, {type: 'rect', cornerRadius: 20, style: 'continuous'})
    assert.equal(viewport.frame.maxWidth, 'infinity')
    assert.deepEqual(page.props.path.value, [])
    const track = viewport.children.props
    assert.equal(track.scrollTargetLayout, true)
    assert.equal(track.spacing, 0)
    assert.deepEqual(track.children.map(p => p.key), ['id1','id2'])
    for (const item of track.children) {
      assert.deepEqual(item.props.containerRelativeFrame, {axes:'horizontal', count:1, span:1, spacing:0})
      const card = item.props.children
      assert.deepEqual(card.props.clipShape, viewport.clipShape)
      assert.equal(card.props.background.type, 'RoundedRectangle')
      const [fee, usage] = card.props.children
      assert.equal(fee.props.background.type.name, 'AccountBackdrop')
      assert.equal(collect(fee, 'Text').length, 3)
      assert.equal(collect(usage, 'UsagePanel').length, 1)
      assert.equal(collect(card, 'Picker').length, 0)
      assert(!card.props.transition)
    }
  }
  check('id1')
  pageChanged(page, 'id2')
  check('id2')
  button(page, '立即刷新桌面小组件').action()
  await flush()
  check('id2')
  collect(page, 'Picker').find(p => p.title === '显示方式').onChanged('used')
  check('id2')
  pageChanged(page, 'id1')
  check('id1')
})

test('看板无时间底栏，显示方式沿用旧设置并双向同步到小组件', async () => {
  const account = reset(1, { mode: 'auto', ttlPolicy: 'fixed', ttlMinutesFixed: 120 }, 180)
  impl = () => good()
  await api.loadAccountCarrierData(account)
  st.get(root).showRemainRatio = false
  const before = cfg.loadChinaTelecomSettings()
  const display = page => collect(page, 'Picker').find(p => p.title === '显示方式')
  for (const [value, amount] of [['used', '30 分钟'], ['remaining', '70 分钟'], ['used', '30 分钟']]) {
    const page = render()
    assert.equal(display(page).value, value)
    const card = collect(page, 'Section')[0].children
    const text = JSON.stringify(expand(card))
    assert(text.includes(amount))
    assert.doesNotMatch(text, /\d\d:\d\d|剩余 \/ 总量|已用 \/ 总量/)
    assert.equal(collect(usagePanel(page), 'Button').length, 0)
    assert.equal(await widget(), 180)
    assert(JSON.stringify(expand(view.el)).includes(amount))
    if (reloads < 2) display(page).onChanged(value === 'used' ? 'remaining' : 'used')
  }
  assert.equal(reloads, 2)
  assert.equal(calls.length, 1)
  assert.deepEqual(cfg.loadChinaTelecomSettings(), before)
})

test('AI 用量色阶：剩余比例临界值、耗尽、缺项与显示方式互不干扰', () => {
  const { quotas, LinearBar, WidgetBar } = load('theme')
  for (const [left, light, dark] of [
    [100, '#079988', '#4DDAC0'], [80, '#079988', '#4DDAC0'],
    [79, '#4175DF', '#8EAFFF'], [50, '#4175DF', '#8EAFFF'],
    [49, '#D47B18', '#F7B564'], [20, '#D47B18', '#F7B564'],
    [19, '#C3383E', '#FF7979'], [1, '#C3383E', '#FF7979'], [0, '#60737D', '#A7BAC3'],
  ]) {
    const item = {total:100, used:100-left}
    for (const remaining of [true, false]) {
      const rows = quotas({flow:item, otherFlow:item, voice:item}, remaining)
      assert.deepEqual(rows.map(row => row.tint.light), ['#1C74FB','#7750EC','#008976'])
      for (const row of rows) {
        assert.deepEqual(row.progressTint, {light,dark})
        assert.equal(row.ratio, (remaining ? left : 100-left) / 100)
        const reader = LinearBar({ratio:row.ratio, tint:row.progressTint})
        const bar = reader.props.children({size:{width:154,height:4}})
        const [track, fill] = collect(bar, 'Capsule')
        assert.deepEqual(fill.fill, {light,dark})
        assert.deepEqual(track.fill, {light:'#E5ECEE',dark:'#32454E'})
        assert.equal(fill.frame.width, 154 * row.ratio)
        const [widgetTrack, widgetFill] = collect(WidgetBar({row}), 'Capsule')
        assert.deepEqual(widgetTrack.fill, track.fill)
        assert.deepEqual(widgetFill.fill, fill.fill)
        assert.equal(widgetFill.scaleEffect.x, row.ratio)
      }
    }
  }
  const empty = {unavailable:true,total:0,used:0}
  const missing = quotas({flow:empty,voice:empty},true)
  assert.deepEqual(missing.map(row => row.ratio), [null,null])
  assert.deepEqual(missing.map(row => WidgetBar({row})), [null,null])
})

test('电信水印卡只有一个整卡编辑入口，空快照、话费及套餐区域均属于当前账号', async () => {
  reset(2)
  impl = () => good()
  let page = render()
  function check(id) {
    const row = collect(page, 'Section')[0].children
    assert.equal(row.props.listRowInsets, 0)
    assert.equal(collect(row, 'NavigationLink').length, 0)
    assert.equal(collect(row, 'Button').length, 2)
    assert.equal(row.props.frame.maxWidth, 'infinity')
    assert.equal(cardButton(page).containerRelativeFrame.span, 1)
    assert.equal(cardButton(page).buttonStyle, 'plain')
    assert.equal(cardButton(page).contentShape, 'rect')
    checkEditor(page, id)
    const card = accountCard(page)
    assert.equal(card.props.contentShape, 'rect')
    assert.equal(card.props.frame.maxWidth, 'infinity')
    assert.equal(card.props.spacing, 0)
    assert(!collect(card, 'Image').some(image => image.systemName === 'pencil'))
    const [fee, usage] = card.props.children
    assert.equal(collect(usage, 'UsagePanel').length, 1)
    assert.equal(collect(card, 'Button').length, 0)
    const background = fee.props.background.type()
    const mark = collect(background, 'SVG')[0]
    const source = load('theme').TelecomLogo({white:true}).props.code
    assert.equal(mark.code.slice(mark.code.indexOf('viewBox')), source.slice(source.indexOf('viewBox')))
    assert(mark.opacity > 0 && mark.opacity < 0.3)
    assert.equal(mark.frame.width, mark.frame.height)
    return JSON.stringify(expand(card))
  }
  assert.match(check('id1'), /暂无快照/)
  button(page, '立即刷新桌面小组件').action()
  await flush()
  page = render(screen, false)
  assert.match(check('id1'), /通用流量/)
  pageChanged(page, 'id2')
  page = render(screen, false)
  assert.match(check('id2'), /0002/)
  pageChanged(page, 'id1')
  page = render(screen, false)
  assert.match(check('id1'), /0001/)
  assert.equal(calls.length, 2)
})

test('无箭头卡片进入对应账号；失败和取消停留，保存及确认删除只返回首页', async () => {
  for (const op of ['save', 'delete']) {
    reset(2)
    const first = render()
    pageChanged(first, 'id2')
    const home = render(screen, false)
    const editor = openEditor(home)
    assert.deepEqual(home.props.path.value, ['id2'])
    const form = render(editor)
    assert.equal(collect(form, 'LabeledInputRow')[0].value, st.get(ak)[1].mobile)
    if (op === 'save') {
      await button(form, '保存并测试连接').action()
      assert.deepEqual(home.props.path.value, ['id2'])
      impl = success
      await button(render(editor, false), '保存并测试连接').action()
      assert.equal(st.get(ak).length, 2)
    } else {
      const del = button(form, '删除此账号')
      del.action()
      await flush()
      assert.deepEqual(home.props.path.value, ['id2'])
      dialog = true
      del.action()
      await flush()
      assert.deepEqual(st.get(ak).map(row => row.id), ['id1'])
    }
    assert.equal(exit, 0)
    assert.deepEqual(home.props.path.value, [])
  }
})

test('桌面小组件三行：整行标签包含左右留白、图标、文字与空白，单行只有一个交互入口', () => {
  for (const count of [0, 2]) {
    reset(count)
    const rows = collect(render(), 'Section').find(s => s.header?.props.children === '桌面小组件').children
    assert.deepEqual(rows.map(row => row.type), ['Button', 'Menu', 'Button'])
    for (const {props} of rows) {
      assert.equal(props.listRowInsets, 0)
      assert.deepEqual(props.contentShape, {kind:'interaction', shape:'rect'})
      const label = props.label ?? props.children
      const content = label.type(label.props)
      assert.equal(content.props.frame.maxWidth, 'infinity')
      assert(content.props.frame.minHeight >= 44)
      assert(content.props.padding.horizontal > 0)
      assert.deepEqual(content.props.contentShape, props.contentShape)
      assert.equal(collect(content, 'Spacer').length, 1)
      for (const control of ['Button','Picker','Menu']) assert.equal(collect(content, control).length, 0)
    }
  }
})

test('AI 同款小组件设置：恢复原刷新间隔，切换重载，刷新时三行禁用，结束后恢复', async () => {
  reset(1, {}, 180)
  const rows = page => collect(page, 'Section')[1].children.map(el => el.props)
  let page = render()
  function checkInterval(hours) {
    const {label, children} = rows(page)[1]
    const title = `${hours}小时`
    assert.equal(collect(label.type(label.props), 'Text').at(-1).children, title)
    assert.deepEqual(children.filter(el => el.props.systemImage === 'checkmark').map(el => el.props.title), [title])
    assert.equal(cfg.loadChinaTelecomSettings().refreshInterval, hours * 60)
  }
  checkInterval(3)
  button(page, '3小时').action()
  assert.equal(reloads, 0)
  for (const hours of [1, 2, 3]) {
    button(page, `${hours}小时`).action()
    page = render(screen, false)
    checkInterval(hours)
  }
  assert.equal(reloads, 3)
  assert.equal(calls.length, 0)
  let finish
  impl = () => new Promise(resolve => {finish = resolve})
  rows(page)[2].action()
  await flush()
  const loading = rows(render(screen, false))
  assert(loading.every(row => row.disabled))
  assert.equal(loading[2].children.props.title, '正在刷新桌面小组件…')
  assert.equal(loading[0].contextMenu, undefined)
  button(loading[1].children, '1小时').action()
  loading[2].action()
  assert.equal(cfg.loadChinaTelecomSettings().refreshInterval, 180)
  assert.equal(calls.length, 1)
  finish(good())
  await flush()
  assert(rows(render(screen, false)).every(row => !row.disabled))
  assert.equal(reloads, 4)
})

test('圆点只在多账号时出现；浅色黑点、深色白点，翻页与增删后联动', () => {
  function check(home, count, current) {
    const [card, desktop] = collect(home, 'Section')
    assert.equal(desktop.header.props.children, '桌面小组件')
    if (count < 2) return assert.equal(card.footer, undefined)
    assert.equal(card.footer.props.frame.alignment, 'center')
    const dots = collect(card.footer, 'Circle')
    assert.equal(dots.length, count)
    assert.equal(collect(card.footer, 'Rectangle').length, 0)
    assert.equal(card.footer.props.spacing, 9.5)
    dots.forEach((dot,i) => {
      assert.deepEqual(dot.frame, {width:8,height:8})
      assert.deepEqual(dot.fill, i === current ? {light:'#000000',dark:'#FFFFFF'} :
        {light:'rgba(0,0,0,0.20)',dark:'rgba(255,255,255,0.30)'})
    })
    assert.equal(card.footer.props.accessibilityLabel, `第 ${current + 1} 个账号，共 ${count} 个`)
  }
  reset(0)
  check(render(), 0)
  reset(1)
  check(render(), 1)
  reset(2)
  const two = render()
  check(two, 2, 0)
  pageChanged(two, 'id2')
  check(render(screen, false), 2, 1)
  reset(3)
  let home = render()
  check(home, 3, 0)
  pageChanged(home, 'id2')
  home = render(screen, false)
  check(home, 3, 1)
  const change = dest(collect(home,'Section')[0].header, 0).props.onChanged
  st.get(ak).push({id:'id4',mobile:'10000000004',name:'sim4',deviceID:''})
  change()
  home = render(screen, false)
  check(home, 4, 3)
  st.get(ak).splice(1)
  dest(collect(home,'Section')[0].header, 0).props.onChanged()
  check(render(screen, false), 1)
  assert.equal(calls.length, 0)
})

test('分页窗口最多十格，只有未展示完的方向缩小两级，选中点始终完整', () => {
  for (const n of [10,11,26]) {
    reset(n)
    let home = render()
    for (const pos of [...Array(n).keys(), 5, 0]) {
      pageChanged(home, `id${pos+1}`)
      home = render(screen, false)
      const footer = collect(home,'Section')[0].footer
      const dots = collect(footer,'Circle')
      assert.equal(dots.length, 10)
      assert.equal(dots.filter(d => d.fill.dark === '#FFFFFF').length, 1)
      assert.equal(dots.find(d => d.fill.dark === '#FFFFFF').frame.width, 8)
      assert.equal(footer.props.accessibilityLabel, `第 ${pos + 1} 个账号，共 ${n} 个`)
      const widths = dots.map(d => d.frame.width)
      if (n === 10) assert(widths.every(w => w === 8))
      else if (pos <= 5) assert.deepEqual(widths, [8,8,8,8,8,8,8,8,6,3.5])
      else if (pos === n-1) assert.deepEqual(widths, [3.5,6,8,8,8,8,8,8,8,8])
      else if (n === 26 && pos === 12) assert.deepEqual(widths, [3.5,6,8,8,8,8,8,8,6,3.5])
    }
  }
  assert.equal(calls.length, 0)
  assert.equal(reloads, 0)
})

// 从渲染后的按钮取意图参数，而不是直接拼装账号 ID。
function footer() {
  const root = view.el.type(view.el.props)
  const child = root.props.children.at(-1)
  assert.equal(child.type.name, 'RefreshFooter')
  return child.type(child.props)
}

test('从 Widget.present 确认桌面浅色纯白与深色 G37 渐变背景、无水印、尾部刷新绑定当前账号', async t => {
  const a = reset()
  seed(a)
  t.after(() => { delete Widget.displaySize })
  for (const [family, width, height] of [['systemSmall',158,158],['systemMedium',338,158],
    ['systemLarge',338,354],['systemExtraLarge',714,342]]) {
    Widget.family = family
    Widget.displaySize = {width,height}
    await widget()
    const root = JSON.parse(JSON.stringify(view.el.type(view.el.props)))
    checkDesktopBackground(root.props.widgetBackground, width, height)
    assert.equal(root.props.children.length, 2)
    assert.equal(root.props.children[0].type, 'VStack')
    assert.equal(footer().props.intent.accountId, a.id)
    assert.equal(calls.length, 0)
  }
})

test('桌面双账号：点击真实按钮配置，单号 503 不吞失败，15 分钟后绕过旧 TTL，另一个正常更新', async t => {
  const original = Date.now
  let now = original()
  Date.now = () => now
  t.after(() => { Date.now = original })
  const a = reset(2)
  cfg.loadTelecomAccounts().forEach(acc => seed(acc, 2))
  assert.equal(await widget(), 58)
  const old = view.el.props.data.updatedAt
  impl = h => h.token === 'sim1' ? {ok:false,status:503} : good(96)
  await actions.perform(footer().props.intent)
  assert.equal(calls.length, 2)
  assert.equal(reloads, 1)
  st.delete(ck(a.id) + ':failed')
  assert.equal(await widget(), 15)
  assert.equal(view.el.props.data.updatedAt, old)
  assert.match(JSON.stringify(expand(footer())), /失败/)
  Widget.parameter = '2'
  assert.equal(await widget(), 60)
  assert.equal(view.el.props.data.fee.balance, '96.00')
  assert.equal(view.el.props.refreshStatus, undefined)
  Widget.parameter = '1'
  now += 5 * 60000
  assert.equal(await widget(), 10)
  assert.equal(calls.length, 2)
  now += 10 * 60000
  impl = () => good(37)
  assert.equal(await widget(), 60)
  assert.equal(calls.length, 3)
  assert.equal(view.el.props.data.fee.balance, '37.00')
  assert.equal(view.el.props.refreshStatus, undefined)
  assert.equal(filesys.has('/group/ct_data_id1.failed.json'), false)
})

test('桌面无快照错误页可立即重试；仅缓存不联网，清理重置后不沿用失败标记', async () => {
  const a = reset()
  assert.equal(await widget(), 15)
  assert.match(JSON.stringify(expand(footer())), /重试/)
  await actions.perform(footer().props.intent)
  assert.equal(await widget(), 15)
  assert.equal(calls.length, 2)
  impl = () => good(39)
  await actions.perform(footer().props.intent)
  assert.equal(await widget(), 60)
  assert.equal(view.el.props.data.fee.balance, '39.00')
  assert.equal(calls.length, 3)
  st.get(root).cache.mode = 'cache_only'
  await actions.perform(footer().props.intent)
  await widget()
  assert.match(JSON.stringify(expand(footer())), /仅缓存/)
  assert.equal(calls.length, 3)
  st.get(root).cache.mode = 'auto'
  impl = () => ({ok:false,status:503})
  await actions.perform(footer().props.intent)
  api.clearAllTelecomCache(true)
  assert(!st.has(ck(a.id) + ':failed'))
  assert.equal(filesys.size, 0)
})

test('仅网络不受自动模式失败冷却限制，手动超时不得将已成功的账号标成失败', async t => {
  const original = Date.now
  let now = original()
  Date.now = () => now
  t.after(() => { Date.now = original })
  const a = reset()
  seed(a, 2)
  await actions.perform({accountId:a.id})
  assert.equal(await widget(), 15)
  st.get(root).cache.mode = 'network_only'
  impl = () => good(28)
  now += 1000
  await widget()
  assert.equal(view.el.props.data.fee.balance, '28.00')
  assert.equal(view.el.props.refreshStatus, undefined)
  st.get(root).cache.mode = 'auto'
  api.noteRefreshFailure(a, now - 1000, true)
  assert.equal(await widget(), 60)
  assert.equal(view.el.props.refreshStatus, undefined)
  assert.equal(calls.length, 2)
})

test('缓存与高级蓝卡复用首页的电信水印，保留左侧图标和缓存状态文案', () => {
  const home = load('theme').AccountBackdrop()
  assert.deepEqual(collect(home, 'SVG')[0].frame, {width:122, height:122})
  for (const [cache, title, detail] of [
    [{}, '缓存有效期 · 1 小时', '网络异常时可使用 1 天 内的快照'],
    [{enabled:false}, '缓存已关闭', '刷新时直接联网查询'],
    [{mode:'cache_only'}, '缓存有效期 · 1 小时', '仅读取本地快照，不会联网'],
  ]) {
    reset(1, cache)
    const page = render(dest(render(), -1))
    const header = collect(page, 'Section')[0].children
    const banner = header.type(header.props)
    assert.deepEqual(collect(banner, 'TelecomLogo'), [{white:true,size:21}])
    assert.deepEqual(collect(banner, 'Text').map(t => t.children), [title, detail])
    const bg = banner.props.background
    const layer = bg.type(bg.props)
    assert.deepEqual(collect(layer, 'Rectangle')[0].fill, collect(home, 'Rectangle')[0].fill)
    const mark = collect(layer, 'SVG')[0]
    assert.equal(mark.code, collect(home, 'SVG')[0].code)
    assert.deepEqual(mark.frame, {width:64, height:64})
    assert(mark.padding.trailing + mark.frame.width < banner.props.padding.trailing)
  }
})

test('重置未删掉登录态也不得复用；清余量保留登录；删除部分失败后可重新打开重试', async () => {
  const a = reset(); seed(a)
  api.clearAllTelecomCache(false)
  impl = success
  await widget()
  assert.deepEqual(calls, ['qryImportantData'])
  const remove = Keychain.remove
  try {
    Keychain.remove = () => false
    assert.throws(() => api.clearAllTelecomCache(true), /部分存储/)
    assert(key.has(kc(a.id)))
    calls = []
    await widget()
    assert.deepEqual(calls, ['userLoginNormal','qryImportantData'])
    const current = cfg.loadTelecomAccounts()[0]
    assert.throws(() => cfg.removeTelecomAccount(current, () => api.clearAccountCache(a.id,true)), /停用/)
    assert.equal(cfg.loadTelecomAccounts()[0].deleting, true)
  } finally { Keychain.remove = remove }
  cfg.removeTelecomAccount(cfg.loadTelecomAccounts()[0], () => api.clearAccountCache(a.id,true))
  assert.equal(cfg.loadTelecomAccounts().length,0)
  assert(!key.has(pw(a.id)) && !key.has(kc(a.id)))
  for (const [obj,method] of [[FileManager,'removeSync'],[Storage,'remove']]) {
    const acc = reset(); impl = success; await api.loadAccountCarrierData(acc)
    const original = obj[method]
    try {
      obj[method] = () => { throw Error('IO') }
      assert.throws(() => api.clearAllTelecomCache(false), /部分存储/)
    } finally { obj[method] = original }
    api.clearAllTelecomCache(false)
    assert.equal(filesys.size,0); assert(!st.has(ck(acc.id)))
  }
})

test('冲突明文隔离不自动恢复，索引写后首次回读异常仍能确认并清理旧密码', () => {
  const a=reset(), legacy=root+':kc_fallback:'+pw(a.id)
  st.set(legacy,'obsolete')
  assert.equal(cfg.loadTelecomAccounts()[0].password,'dummy')
  assert(!st.has(legacy)); key.delete(pw(a.id))
  assert.equal(cfg.loadTelecomAccounts()[0].password,'')
  key.set(pw(a.id),'dummy')
  const set=Storage.set, get=Storage.get
  let glitch=false
  try {
    Storage.set=(k,v)=>{ if(k===ak)glitch=true;return set(k,v) }
    Storage.get=k=>{if(k===ak && glitch){glitch=false;throw Error('readback')}return get(k)}
    const saved=cfg.saveVerifiedAccount({...a,name:'edited'})
    assert(cfg.isCurrentAccount(saved));assert.equal(cfg.loadTelecomAccounts()[0].name,'edited')
    assert(!key.has(pw(a.id)));assert(!key.has(pw(a.id)+':legacyConflict'))
  } finally {Storage.get=get;Storage.set=set}
})

test('设置读取失败、仅缓存切换与删号均阻止后续联网和写回',async()=>{
  let a=reset(1,{mode:'cache_only'})
  const get=Storage.get
  try {
    let fail=true
    Storage.get=k=>{if(k===root && fail){fail=false;throw Error('IO')}return get(k)}
    await widget();assert.equal(calls.length,0);assert.match(view.el.props.message,/未联网/)
  } finally {Storage.get=get}
  for(const remove of [false,true]) {
    a=reset(); let finish
    if(remove)key.delete(kc(a.id))
    impl=()=>new Promise(r=>finish=r)
    const pending=api.loadAccountCarrierData(a);await flush()
    if(remove)cfg.removeTelecomAccount(a,()=>api.clearAccountCache(a.id,true))
    else st.get(root).cache.mode='cache_only'
    finish(remove?login():{ok:false,status:401})
    assert.equal((await pending).decision,'invalidated');assert.equal(calls.length,1);assert(!st.has(ck(a.id)))
  }
})

test('密码暂不可读按允许时长兜底，禁止兜底或过期时给出解锁提示',async()=>{
  for(const [allow,age,visible] of [[true,90,true],[false,90,false],[true,1500,false]]){
    const a=reset(1,{allowStaleOnError:allow});seed(a,age);key.delete(pw(a.id))
    assert.equal(await widget(),15);assert.equal(calls.length,0)
    if(visible)assert.equal(view.el.props.refreshStatus,'请解锁')
    else assert.match(view.el.props.message,/解锁/)
    key.set(pw(a.id),'dummy');impl=success;await widget();assert.equal(calls.length,1)
  }
})

test('只给余量时不猜总数或已用；零值、分隔符和不完整明细分开处理', async () => {
  const {quotas} = load('theme')
  const raw = flowInfo => ({balanceInfo:{indexBalanceDataInfo:{balance:20}}, flowInfo, voiceInfo:{voiceDataInfo:{balance:40}}})
  const data = api.convertToCarrierData(raw({commonFlow:{balance:1048576}, specialAmount:{balance:0}}))
  assert.deepEqual(quotas(data,true).map(x=>x.value),['1 GB','0 MB','40 分钟'])
  assert(quotas(data,false).every(x=>x.ratio===null && x.value==='—' && x.total===''))
  const detail = value => raw({flowList:[{title:'国内通用流量',leftTitleHh:'2 GB',rightTitleHh:value}]})
  assert.equal(quotas(api.convertToCarrierData(detail('1,024 MB')),true)[0].value,'1 GB')
  assert.equal(quotas(api.convertToCarrierData(detail('0')),true)[0].ratio,0)
  for(const source of [...['--','1,2 MB','1 XB','-1 MB','1 MB 2 KB',null].map(detail),raw({commonFlow:{balance:-1,used:100}})]) {
    const unavailable=api.convertToCarrierData(source)
    assert.equal(unavailable.flow.unavailable,true)
    for (const remaining of [true,false]) {
      const row=quotas(unavailable,remaining)[0]
      assert.equal(row.value,'—');assert.equal(row.ratio,null);assert.equal(row.total,'')
    }
  }
  const a=reset();impl=success;await api.loadAccountCarrierData(a)
  for(const bad of [detail('--'),raw({specialAmount:{balance:123}})]) {
    impl=()=>body(bad);const r=await api.loadAccountCarrierData(a,{forceRefresh:true})
    assert.equal(r.decision,'stale_fallback');assert.equal(st.get(ck(a.id)).data.fee.balance,'88.00')
  }
})

test('App 手动失败、桌面写失败均提示旧数据并申请 15 分钟重试',async()=>{
  const a=reset();seed(a,2)
  button(render(),'立即刷新桌面小组件').action(); await flush()
  assert.equal(await widget(),15);assert.equal(view.el.props.refreshStatus,'失败')
  reset();seed(a,2);impl=()=>good(77)
  const put=Storage.set, write=FileManager.writeAsStringSync
  try {
    Storage.set=(k,v)=>k===ck(a.id)?false:put(k,v)
    FileManager.writeAsStringSync=()=>{throw Error('IO')}
    await actions.perform({accountId:a.id})
  } finally {Storage.set=put;FileManager.writeAsStringSync=write}
  assert.equal(await widget(),15);assert.equal(view.el.props.refreshStatus,'失败')
  assert.equal(view.el.props.data.fee.balance,'88.00')
  await actions.perform({accountId:a.id}); await widget(); assert.equal(view.el.props.data.fee.balance,'77.00')
})

test('仅网络密码错误同一次重绘不重复登录；主动重试与 10 秒后独立联网不受阻',async t=>{
  const real=Date.now;let now=real();Date.now=()=>now;t.after(()=>{Date.now=real})
  const a=reset(1,{mode:'network_only'});key.delete(kc(a.id))
  impl=()=>ok({responseData:{resultCode:'DENIED',resultDesc:'密码错误'}})
  await actions.perform({accountId:a.id});await widget();assert.deepEqual(calls,['userLoginNormal'])
  await actions.perform({accountId:a.id});await widget();assert.equal(calls.length,2)
  now+=11000;await widget();assert.equal(calls.length,3)
})

test('独立实例反序返回不覆盖新值；同版不同值不采信；提交互斥且释放锁',async t=>{
  const real=Date.now;let now=real();Date.now=()=>now
  const a=reset(), module=mods.get('telecomApi.ts')
  mods.delete('telecomApi.ts');const other=load('telecomApi')
  const locks=new Set(), remove=FileManager.removeSync, exists=FileManager.existsSync
  t.after(()=>{Date.now=real;mods.set('telecomApi.ts',module);delete FileManager.createDirectorySync
    FileManager.existsSync=exists;FileManager.removeSync=remove})
  FileManager.createDirectorySync=k=>{if(locks.has(k))throw Error('busy');locks.add(k)}
  FileManager.existsSync=k=>locks.has(k)||exists(k)
  FileManager.removeSync=k=>locks.delete(k)||remove(k)
  let finish;impl=()=>new Promise(r=>finish=r)
  const old=api.loadAccountCarrierData(a,{forceRefresh:true});await flush();now+=10
  impl=()=>good(44);await other.loadAccountCarrierData(a,{forceRefresh:true});now+=10;finish(good(11))
  assert.equal((await old).decision,'superseded');assert.equal(locks.size,0)
  assert.equal(api.dashboardSnapshot(a,cfg.loadChinaTelecomSettings().cache,60).data.fee.balance,'44.00')
  const path='/group/ct_data_id1.json', conflict=JSON.parse(filesys.get(path))
  conflict.data.fee.balance='123.00';filesys.set(path,JSON.stringify(conflict))
  assert.equal(api.dashboardSnapshot(a,cfg.loadChinaTelecomSettings().cache,60),null)
  impl=()=>good(61);assert.equal((await api.loadAccountCarrierData(a)).data.fee.balance,'61.00')
  assert.equal(api.dashboardSnapshot(a,cfg.loadChinaTelecomSettings().cache,60).data.fee.balance,'61.00')
  assert.equal(locks.size,0)
})

test('首页重绘重新计算旧快照，失败后采纳桌面恢复的数据',async t=>{
  const real=Date.now;let now=real();Date.now=()=>now;t.after(()=>{Date.now=real})
  const a=reset();impl=()=>good(33)
  button(render(),'立即刷新桌面小组件').action();await flush();now+=121*60000
  const card=()=>JSON.stringify(expand(accountCard(render(screen,false))))
  assert.match(card(),/旧快照/);now+=1440*60000;assert.doesNotMatch(card(),/¥33.00/)
  reset();button(render(),'立即刷新桌面小组件').action();await flush()
  impl=()=>good(54);now+=500;await actions.perform({accountId:a.id})
  assert.match(card(),/¥54.00/)
})

test('数字备注与尾号交叉命中时拒绝误选；同尾号小号标题同时带序号',async()=>{
  reset(2);st.get(ak)[1].name='0001'
  const match=()=>cfg.resolveAccountForWidget(cfg.loadTelecomAccounts(),'0001')
  assert.equal(match().reason,'ambiguous')
  st.get(ak)[1].name='sim2';st.get(ak)[0].name='0001';assert.equal(match().account.id,'id1')
  st.get(ak).forEach(account => {account.name=''})
  st.get(ak)[1].mobile='10100010001';key.delete(kc('id2'));impl=success;Widget.family='systemSmall'
  for(const param of ['1','2']) {
    Widget.parameter=param;await widget();const text=JSON.stringify(expand(view.el))
    assert(text.includes(`#${param} · 0001`));assert(!text.includes('10100010001'))
  }
})

test('提交中锁定登录凭据，忽略迟到的输入、清空及再次点击，失败后解锁',async()=>{
  reset();const editor=openEditor(render()), form=render(editor)
  const original=collect(form,'LabeledInputRow'), save=button(form,'保存并测试连接')
  let done;impl=()=>new Promise(r=>done=r)
  const pending=save.action();await flush();await save.action()
  original[1].onChanged('');original[2].onChanged('late')
  const busy=render(editor,false);assert.equal(collect(busy,'Section')[0].disabled,true)
  for(const field of collect(busy,'LabeledInputRow'))field.onChanged('unexpected')
  assert.deepEqual(collect(render(editor,false),'LabeledInputRow').map(f=>f.value),original.map(f=>f.value))
  assert.equal(calls.length,1);done({ok:false,status:503});await pending
  assert.equal(collect(render(editor,false),'Section')[0].disabled,false)
})

test('全屏设置写失败保留原值并提示，随后可再设置',()=>{
  reset();const page=dest(render(),-1), toggle=()=>collect(render(page,false),'Toggle').at(-1)
  const set=Storage.set, before=collect(render(page),'Toggle').at(-1)
  try {Storage.set=()=>false;before.onChanged(false)} finally {Storage.set=set}
  assert.equal(toggle().value,true);assert.match(alerts.at(-1).title,/全屏/)
  toggle().onChanged(false);assert.equal(toggle().value,false);assert.equal(cfg.readFullscreenPref(true),false)
})

test('钥匙串键存在但暂不可读时，两种旧版迁移均不能改写当前凭据',()=>{
  const a=reset(), id=pw(a.id), get=Keychain.get, fallback=root+':kc_fallback:'+id
  try {
    Keychain.contains=k=>key.has(k);Keychain.get=k=>k===id?null:get(k)
    st.set(fallback,'old-fake')
    assert.equal(cfg.loadTelecomAccounts()[0].password,'');assert.equal(key.get(id),'dummy')
    st.set(root,{mobile:a.mobile,password:'legacy'})
    assert.throws(()=>cfg.loadTelecomAccounts(),/Keychain/);assert.equal(key.get(id),'dummy')
    assert.equal(st.get(root).password,'legacy')
  } finally {delete Keychain.contains;Keychain.get=get}
})

test('从编辑页验证保存：空语音、定向总量占位、已用空串各自不阻断保存', async () => {
  const { quotas } = load('theme')
  for (const kind of ['voice', 'directional', 'common']) {
    const a = reset(); seed(a, 2)
    const response = {
      balanceInfo: { indexBalanceDataInfo: { balance: 20 } },
      voiceInfo: { voiceDataInfo: kind === 'voice' ? {} : { balance: '40', used: 10 } },
      flowInfo: {
        commonFlow: { balance: '1,048,576', used: kind === 'common' ? '' : '1048576' },
        specialAmount: { balance: 2097152, total: kind === 'directional' ? '--' : 3145728 },
      },
    }
    impl = h => h.code === 'userLoginNormal' ? login() : body(response)
    const home = render(), editor = openEditor(home), form = render(editor)
    collect(form, 'LabeledInputRow')[2].onChanged('edited')
    await button(render(editor, false), '保存并测试连接').action()
    assert.deepEqual(calls, ['userLoginNormal', 'qryImportantData'])
    assert.deepEqual(home.props.path.value, [])
    assert.equal(cfg.loadTelecomAccounts()[0].name, 'edited')
    assert.equal(alerts.length, 0)
    await widget()
    assert.equal(calls.length, 2)
    const data = view.el.props.data
    assert.equal(data.fee.balance, '20.00')
    assert.deepEqual(quotas(data, true).map(r => r.value), ['1 GB', '2 GB', kind === 'voice' ? '—' : '40 分钟'])
    const row = quotas(data, false)[kind === 'voice' ? 2 : kind === 'directional' ? 1 : 0]
    assert.equal(row.value, '—'); assert.equal(row.ratio, null)
  }
})

test('空汇总回退同类明细，缺一条不算部分合计，矛盾总量仅显示明确的余量', () => {
  const { quotas } = load('theme')
  const response = {
    balanceInfo: {indexBalanceDataInfo:{balance:0}},
    flowInfo: {commonFlow:{}, specialAmount:{balance:'--'}, flowList:[
      {title:'全国通用',rightTitleHh:'2 GB',leftTitleHh:'1 GB'},
      {title:'国内定向',rightTitleHh:'3 GB',leftTitleHh:'--'},
    ]}, voiceInfo:{voiceDataInfo:{balance:20,used:30,total:0}},
  }
  const rows = () => quotas(api.convertToCarrierData(response),true)
  assert.deepEqual(rows().map(r=>r.value),['2 GB','3 GB','20 分钟'])
  assert.deepEqual(rows().map(r=>r.ratio),[2/3,null,null])
  response.flowInfo.flowList.push({title:'全国通用',rightTitleHh:'--'})
  assert.deepEqual(rows().map(r=>r.value),['—','3 GB','20 分钟'])
})

test('新增与改号均可仅凭有效余额保存，不继承其他号码的余量；无效余额仍拒绝', async () => {
  reset(0)
  const input = {id:'',mobile:'10000000001',password:'dummy',name:'test',deviceID:''}
  const sample = balance => body({balanceInfo:{indexBalanceDataInfo:{balance}},
    voiceInfo:{voiceDataInfo:{balance:'--'}},flowInfo:{commonFlow:{},specialAmount:{used:' '}}})
  impl = h => h.code === 'userLoginNormal' ? login() : sample(12)
  await api.verifyAndSaveAccount(input,active)
  const a = cfg.loadTelecomAccounts()[0]
  impl = success;await api.loadAccountCarrierData(a,{forceRefresh:true})
  const before=st.get(ck(a.id)), auth=key.get(kc(a.id))
  impl = h => h.code === 'userLoginNormal' ? login() : sample('--')
  const newAccount = {...a, mobile:'10000000002'}
  await assert.rejects(api.verifyAndSaveAccount(newAccount,active),/余额数据/)
  assert.equal(st.get(ck(a.id)),before);assert.equal(key.get(kc(a.id)),auth)
  assert.equal(cfg.loadTelecomAccounts()[0].mobile,a.mobile)
  impl = h => h.code === 'userLoginNormal' ? login() : sample(0)
  await api.verifyAndSaveAccount(newAccount,active)
  const next=st.get(ck(a.id))
  assert.equal(next.mobile,newAccount.mobile);assert.equal(next.data.fee.balance,'0.00')
  assert.deepEqual(load('theme').quotas(next.data,true).map(r=>r.value),['—','—'])
})

test('四种桌面与锁屏矩形优先显示当前备注，不追加尾号；改备注不依赖快照更新',async()=>{
  reset(2)
  for(const a of cfg.loadTelecomAccounts())seed(a)
  Widget.parameter='2'
  for(const family of ['systemSmall','systemMedium','systemLarge','systemExtraLarge','accessoryRectangular']) {
    Widget.family=family
    for(const name of ['  示例号  ','这是一个很长的测试账号备注','  ']) {
      st.get(ak)[1].name=name
      await widget()
      const text=JSON.stringify(expand(view.el))
      assert.equal(view.el.props.data.accountId,'id2')
      if(name.trim()) {
        assert(text.includes(name.trim()));assert.doesNotMatch(text,/0002|\*{4}|sim1/)
      } else assert(text.includes(family==='systemSmall'?'0002':'100****0002'))
      if(family.startsWith('system'))assert.equal(footer().props.intent.accountId,'id2')
    }
  }
  assert.equal(calls.length,0)
})

test('同尾号同备注时小号只展示备注；预览序号唯一且不泄露号码',async t=>{
  reset(2);st.get(ak)[1].mobile='10100010001'
  st.get(ak).forEach(account=>{account.name='示例号'})
  for(const a of cfg.loadTelecomAccounts())seed(a)
  Widget.family='systemSmall';Widget.parameter='2';await widget()
  const text=JSON.stringify(expand(view.el));assert.match(text,/示例号/);assert.doesNotMatch(text,/0001|#2/)
  let preview;Widget.preview=async opts=>{preview=opts};t.after(()=>{delete Widget.preview})
  const page=render();pageChanged(page,'id2');button(render(screen,false),'预览桌面小组件').action();await flush()
  assert.deepEqual(preview.parameters,{options:{'1 · 示例号':'1','2 · 示例号':'2'},default:'2 · 示例号'})
  assert.equal(calls.length,0)
})
