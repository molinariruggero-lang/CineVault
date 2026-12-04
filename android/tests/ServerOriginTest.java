import app.drlode.videoteca.ServerOrigin;
import java.net.URI;
public class ServerOriginTest {
 static void check(boolean value){if(!value)throw new AssertionError();}
 public static void main(String[] args){
  URI server=ServerOrigin.parse("https://cinema.example.test:8443/web");
  check(ServerOrigin.permits(server,"https://cinema.example.test:8443/web/login"));
  for(String denied:new String[]{"http://cinema.example.test:8443/","https://cinema.example.test/","https://cinema.example.test.evil.test:8443/","https://user@cinema.example.test:8443/","file:///data/local","javascript:alert(1)","https://evil.test:8443/"})check(!ServerOrigin.permits(server,denied));
  for(String invalid:new String[]{"http://192.168.1.5:8787","https://user:pass@cinema.example.test","https://cinema.example.test?q=secret","https://cinema.example.test/#key","https://cinema.example.test:99999","not-a-url"}){
   boolean rejected=false;try{ServerOrigin.parse(invalid);}catch(IllegalArgumentException e){rejected=true;}check(rejected);
  }
  check(ServerOrigin.permits(ServerOrigin.parse("https://cinema.example.test"),"https://CINEMA.EXAMPLE.TEST:443/login"));
  System.out.println("15 URL/security assertions passed");
 }
}
