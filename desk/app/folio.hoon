::  folio: a public page of the apps this ship publishes
::
::    GET  /folio              the page
::    GET  /folio/apps.json    what %treaty says we publish, newest update first
::    GET  /folio/icon/[desk]  a published desk's own /web/icon
::
::    anyone can read it, so it only ever speaks of published desks. nothing is
::    kept: publish an app and it's here, unpublish it and it's gone.
::
::    a ship that publishes nothing can try the page on some of its desks:
::      :folio [%demo ~[%vantage %drift]]    and  :folio [%demo ~]  to stop
::
/-  docket
/+  default-agent, dbug, server, fresh
|%
+$  state-0  [%0 demo=(list desk)]
+$  card  card:agent:gall
--
::
%-  agent:dbug
=|  state-0
=*  state  -
^-  agent:gall
=<
|_  =bowl:gall
+*  this  .
    def   ~(. (default-agent this %|) bowl)
    hc    ~(. +> bowl)
::
++  on-init
  ^-  (quip card _this)
  [[%pass /eyre/connect %arvo %e %connect [~ /folio] dap.bowl]~ this]
++  on-save  !>(state)
++  on-load
  |=  =vase
  ^-  (quip card _this)
  `this(state !<(state-0 vase))
::
++  on-poke
  |=  [=mark =vase]
  ^-  (quip card _this)
  ?+    mark  (on-poke:def mark vase)
      %handle-http-request
    =+  !<([eyre-id=@ta req=inbound-request:eyre] vase)
    [(give-simple-payload:app:server eyre-id (~(send fresh bowl req) (handle:hc request.req))) this]
  ::
      %noun
    ?>  =(our src):bowl
    =+  !<([%demo desks=(list desk)] vase)
    `this(demo desks)
  ==
::
++  on-watch
  |=  =path
  ^-  (quip card _this)
  ?:  ?=([%http-response @ ~] path)  `this
  (on-watch:def path)
::
++  on-arvo
  |=  [=wire =sign-arvo]
  ^-  (quip card _this)
  ?.  ?=([%eyre %connect ~] wire)  (on-arvo:def wire sign-arvo)
  ?>  ?=([%eyre %bound *] sign-arvo)
  ~?  !accepted.sign-arvo  [dap.bowl %eyre-bind-failed binding.sign-arvo]
  `this
::
++  on-leave  on-leave:def
++  on-peek   on-peek:def
++  on-agent  on-agent:def
++  on-fail   on-fail:def
--
::
|_  =bowl:gall
++  base  |=(=desk `path`/(scot %p our.bowl)/[desk]/(scot %da now.bowl))
::
++  handle
  |=  =request:http
  ^-  simple-payload:http
  ?.  ?=(?(%'GET' %'HEAD') method.request)  [[405 ~] ~]
  =/  at=[site=(list @t) ext=(unit @ta)]
    =/  rl  (parse-request-line:server url.request)
    [site.rl ext.rl]
  ?+    at  not-found:gen:server
      [[%folio ?(~ [%$ ~])] ~]     (file /web/index/html)  ::  /folio/ too (Glurff asks for it)
      [[%folio %apps ~] ~ %json]   (json-response:gen:server apps-json)
      [[%folio %icon @ ~] ~]
    =*  d  i.t.t.site.at
    ?.  (~(has in shown) d)  not-found:gen:server
    (icon d)
  ::
      [[%folio %web @ ~] ~ @]
    =/  pax=path  /web/[i.t.t.site.at]/[u.ext.at]
    ?.  .^(? %cu (weld (base q.byk.bowl) pax))  not-found:gen:server
    (file pax)
  ==
::  +shown: the desks we publish. %treaty holds the list Landscape shows others
::
++  shown
  ^-  (set desk)
  ?^  demo  (sy demo)
  ?.  .^(? %gu /(scot %p our.bowl)/treaty/(scot %da now.bowl)/$)  ~
  =/  all
    ;;  [%ini all=(set [=ship =desk])]
    .^(* %gx /(scot %p our.bowl)/treaty/(scot %da now.bowl)/alliance/noun)
  %-  ~(gas in *(set desk))
  %+  murn  ~(tap in all.all)
  |=  [=ship =desk]
  ?:(&(=(our.bowl ship) !=(q.byk.bowl desk)) `desk ~)
::
++  apps-json
  ^-  json
  =,  enjs:format
  =/  apps=(list [at=@da =json])  (murn ~(tap in shown) app-json)
  %-  pairs
  :~  ['ship' s+(scot %p our.bowl)]
      ['apps' a+(turn (sort apps |=([a=[at=@da *] b=[at=@da *]] (gth at.a at.b))) |=([* =json] json))]
  ==
::
++  app-json
  |=  =desk
  ^-  (unit [@da json])
  =/  pax=path  (weld (base desk) /desk/docket-0)
  ?.  .^(? %cu pax)  ~
  =/  got  (mule |.(.^(docket:docket %cx pax)))
  ?:  ?=(%| -.got)  ~
  =/  d=docket:docket  p.got
  =/  at=@da  da:.^(cass:clay %cw (base desk))
  =,  enjs:format
  :^  ~  at  %o
  %-  ~(gas by *(map @t json))
  :~  ['desk' s+desk]
      ['title' s+title.d]
      ['info' s+info.d]
      ['version' s+(rap 3 (join '.' (turn `(list @ud)`~[major.version.d minor.version.d patch.version.d] |=(n=@ud (crip (a-co:co n))))))]
      ['updated' (sect at)]
      ['source' s+website.d]
      ['page' ?~(at=(page desk href.d) ~ s+(spat u.at))]
  ==
::  +page: a page outside /apps, which may be open to anyone. the browser checks.
::  the docket may name one; if not, see whether something serves /[desk]
::
++  page
  |=  [=desk =href:docket]
  ^-  (unit path)
  ?:  &(?=(%site -.href) !?=([%apps *] path.href))  `path.href
  =/  all
    ;;  (list [[site=(unit @t) =path] *])
    .^(* %e /(scot %p our.bowl)/bindings/(scot %da now.bowl))
  ?:((lien all |=([[* =path] *] =(/[desk] path))) `/[desk] ~)
::  +icon: marks differ from desk to desk, so take what's there as a noun
::
++  icon
  |=  =desk
  ^-  simple-payload:http
  =/  svg=path  (weld (base desk) /web/icon/svg)
  =/  png=path  (weld (base desk) /web/icon/png)
  =/  hit=(unit [type=@t =path])
    ?:  .^(? %cu svg)  `['image/svg+xml' svg]
    ?:  .^(? %cu png)  `['image/png' png]
    ~
  ?~  hit  not-found:gen:server
  =/  raw  .^(* %cx path.u.hit)
  =/  body=(unit octs)
    ?@  raw  `(as-octs:mimes:html raw)
    ?@  -.raw  ((soft octs) raw)
    (bind ((soft mime) raw) tail)
  ?~  body  not-found:gen:server
  :_  body
  :-  200
  :~  ['content-type' type.u.hit]
      ['cache-control' 'max-age=3600']
      ['x-content-type-options' 'nosniff']
      ['content-security-policy' 'default-src \'none\'; style-src \'unsafe-inline\'; img-src data:']
  ==
::
++  file
  |=  =path
  ^-  simple-payload:http
  =/  pax  (weld (base q.byk.bowl) path)
  =/  ext  (rear path)
  =/  long=?  ?=(?(%woff2 %png) ext)
  =/  type
    ?+  ext  'text/plain; charset=utf-8'
      %html   'text/html; charset=utf-8'
      %js     'text/javascript; charset=utf-8'
      %css    'text/css; charset=utf-8'
      %svg    'image/svg+xml'
      %png    'image/png'
      %woff2  'font/woff2'
    ==
  =/  raw  .^(* %cx pax)
  =/  body=octs  ?@(raw (as-octs:mimes:html raw) ;;(octs raw))
  [[200 ~[['content-type' type] ['cache-control' ?:(long 'max-age=604800' 'no-cache')]]] `body]
--
