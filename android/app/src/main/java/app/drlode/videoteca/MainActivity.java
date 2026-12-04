package app.drlode.videoteca;
import android.app.Activity;
import android.os.Bundle;
import android.graphics.Color;
import android.net.http.SslError;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.*;
import android.widget.*;
import java.net.URI;
/** Preview client for the authenticated Dr.Lode browser server or a user-selected Jellyfin server. */
public final class MainActivity extends Activity {
 private FrameLayout root;
 private LinearLayout content;
 private WebView web;
 private TextView message;
 private View fullscreen;
 private WebChromeClient.CustomViewCallback fullscreenCallback;
 private boolean destroyed;
 private int generation;
 private int dp(int value){return Math.round(value*getResources().getDisplayMetrics().density);}
 @Override public void onCreate(Bundle state){
  super.onCreate(state);
  root=new FrameLayout(this);root.setBackgroundColor(Color.rgb(17,17,21));
  root.setOnApplyWindowInsetsListener((view,insets)->{
   if(android.os.Build.VERSION.SDK_INT>=30){
    android.graphics.Insets bars=insets.getInsets(android.view.WindowInsets.Type.systemBars()|android.view.WindowInsets.Type.displayCutout());
    view.setPadding(bars.left,bars.top,bars.right,bars.bottom);
   }else view.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());
   return insets;
  });
  setContentView(root);clearSessionThenShow();
 }
 private void resetContent(){root.removeAllViews();content=new LinearLayout(this);content.setOrientation(LinearLayout.VERTICAL);root.addView(content,new FrameLayout.LayoutParams(-1,-1));}
 private TextView text(String value,int size){TextView t=new TextView(this);t.setText(value);t.setTextSize(size);t.setTextColor(Color.WHITE);t.setPadding(dp(12),dp(10),dp(12),dp(10));return t;}
 private Button button(String label){Button b=new Button(this);b.setText(label);b.setMinHeight(dp(48));return b;}
 private void clearSessionThenShow(){
  int current=++generation;closeWeb();resetContent();content.addView(text("Dr.Lode Videoteca · 7.0 preview",24));content.addView(text("Pulizia della sessione locale…",16));
  WebStorage.getInstance().deleteAllData();
  CookieManager.getInstance().removeAllCookies(ignored->{CookieManager.getInstance().flush();if(!destroyed&&current==generation)showConnect();});
 }
 private void showConnect(){
  resetContent();content.addView(text("Dr.Lode Videoteca",28));
  content.addView(text("Collegati al tuo server Dr.Lode o Jellyfin tramite HTTPS. Il PC o il server deve essere raggiungibile. Nessuna porta viene aperta dall'app.",16));
  EditText address=new EditText(this);address.setHint("https://server.example.it");address.setInputType(android.text.InputType.TYPE_CLASS_TEXT|android.text.InputType.TYPE_TEXT_VARIATION_URI);address.setSingleLine(true);address.setPadding(dp(12),dp(12),dp(12),dp(12));content.addView(address);
  Button connect=button("Collegati");content.addView(connect);
  message=text("Nessun server preconfigurato. Il certificato TLS deve essere attendibile dal dispositivo.",14);content.addView(message);
  connect.setOnClickListener(v->{try{openServer(ServerOrigin.parse(address.getText().toString()));}catch(IllegalArgumentException e){message.setText("Indirizzo non valido: usa HTTPS senza credenziali, query o frammenti.");}});
 }
 private void openServer(URI server){
  resetContent();LinearLayout toolbar=new LinearLayout(this);toolbar.setOrientation(LinearLayout.HORIZONTAL);
  Button back=button("Indietro"),disconnect=button("Cambia server");toolbar.addView(back);toolbar.addView(disconnect);content.addView(toolbar);
  message=text("Server: "+server.getHost(),14);content.addView(message);
  WebView w=new WebView(this);web=w;WebSettings s=w.getSettings();
  s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
  s.setJavaScriptCanOpenWindowsAutomatically(false);s.setSupportMultipleWindows(false);s.setMediaPlaybackRequiresUserGesture(true);s.setSaveFormData(false);
  CookieManager.getInstance().setAcceptCookie(true);CookieManager.getInstance().setAcceptThirdPartyCookies(w,false);
  w.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request){
    boolean deny=request.isForMainFrame()&&!ServerOrigin.permits(server,request.getUrl().toString());
    if(deny&&web==w)message.setText("Navigazione esterna bloccata. Usa Cambia server.");return deny;
   }
   @Override public void onPageStarted(WebView view,String url,android.graphics.Bitmap favicon){
    if(!ServerOrigin.permits(server,url)){view.stopLoading();if(web==w)message.setText("Navigazione non autorizzata bloccata.");}
   }
   @Override public void onReceivedSslError(WebView view,SslErrorHandler handler,SslError error){handler.cancel();if(web==w)message.setText("Certificato TLS non valido. Connessione rifiutata.");}
   @Override public void onReceivedError(WebView view,WebResourceRequest request,WebResourceError error){if(web==w&&request.isForMainFrame())message.setText("Server non raggiungibile o errore di connessione. Controlla rete e indirizzo.");}
  });
  w.setWebChromeClient(new WebChromeClient(){
   @Override public void onShowCustomView(View view,CustomViewCallback callback){if(fullscreen!=null){callback.onCustomViewHidden();return;}fullscreen=view;fullscreenCallback=callback;content.setVisibility(View.GONE);root.addView(view,new FrameLayout.LayoutParams(-1,-1));}
   @Override public void onHideCustomView(){hideVideo();}
  });
  content.addView(w,new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,0,1));
  back.setOnClickListener(v->goBack());disconnect.setOnClickListener(v->clearSessionThenShow());w.loadUrl(server.toString());
 }
 private void hideVideo(){if(fullscreen==null)return;root.removeView(fullscreen);fullscreen=null;content.setVisibility(View.VISIBLE);WebChromeClient.CustomViewCallback c=fullscreenCallback;fullscreenCallback=null;if(c!=null)c.onCustomViewHidden();}
 private void closeWeb(){hideVideo();if(web!=null){WebView old=web;web=null;old.stopLoading();if(old.getParent() instanceof ViewGroup)((ViewGroup)old.getParent()).removeView(old);old.clearHistory();old.clearCache(true);old.destroy();}}
 private void goBack(){if(fullscreen!=null)hideVideo();else if(web!=null&&web.canGoBack())web.goBack();else if(web!=null)clearSessionThenShow();else finish();}
 @Override public void onBackPressed(){goBack();}
 @Override protected void onDestroy(){destroyed=true;generation++;closeWeb();super.onDestroy();}
}
