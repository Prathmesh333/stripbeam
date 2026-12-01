package np.com.saikripa.beamblaster.ir_utils;
import org.junit.Test;
import static org.junit.Assert.*;
public class NecIrBuilderTest {
    @Test public void decodesToLegacyWordWithLeadingZeroByte() {
        int[] p = NecIrBuilder.buildNecPattern(0x00F7,0xC03F);
        assertEquals(67,p.length); assertEquals(9000,p[0]); assertEquals(4500,p[1]); assertEquals(560,p[66]);
        long result=0;
        for(int i=2;i<66;i+=2){assertEquals(560,p[i]);assertTrue(p[i+1]==560||p[i+1]==1690);result=(result<<1)|(p[i+1]==1690?1:0);}
        assertEquals(0x00F7C03FL,result);
        for(int i=3;i<18;i+=2) assertEquals(560,p[i]);
    }
}
