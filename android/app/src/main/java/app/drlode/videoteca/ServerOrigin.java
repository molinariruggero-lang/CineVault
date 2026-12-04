package app.drlode.videoteca;
import java.net.URI;
import java.util.Locale;
public final class ServerOrigin {
 private ServerOrigin() {}
 public static URI parse(String raw) {
  URI u=URI.create(raw.trim());
  if(!"https".equalsIgnoreCase(u.getScheme())||u.getHost()==null||u.getRawUserInfo()!=null||u.getRawQuery()!=null||u.getRawFragment()!=null||u.getPort()==0||u.getPort()>65535)throw new IllegalArgumentException("Indirizzo HTTPS non valido.");
  return u;
 }
 private static int port(URI u){return u.getPort()==-1?443:u.getPort();}
 public static boolean permits(URI server,String target){
  try{URI u=URI.create(target);return "https".equalsIgnoreCase(u.getScheme())&&u.getHost()!=null&&u.getRawUserInfo()==null&&server.getHost().toLowerCase(Locale.ROOT).equals(u.getHost().toLowerCase(Locale.ROOT))&&port(server)==port(u);}
  catch(IllegalArgumentException ex){return false;}
 }
}
