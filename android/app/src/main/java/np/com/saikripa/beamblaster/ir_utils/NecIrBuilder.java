package np.com.saikripa.beamblaster.ir_utils;

public class NecIrBuilder {
        private static final String TAG = "BeamBlasterIR";

        /**
         * Builds NEC IR pattern for Android ConsumerIrManager.
         * Supports full 16-bit address and 16-bit command (not truncated).
         *
         * @param address Device address (0-65535)
         * @param command Full 16-bit command (0-65535)
         * @return NEC formatted pattern
         */
        public static int[] buildNecPattern(int address, int command) {
            // Combine address and command into one 32-bit integer
            // Shift address 16 bits left and OR with command
            int fullCode = ((address & 0xFFFF) << 16) | (command & 0xFFFF);

            int[] pattern = new int[2 + 32 * 2 + 1];
            int idx = 0;
            pattern[idx++] = 9000;  // Lead pulse
            pattern[idx++] = 4500;  // Lead space

            // Send bits MSB first of fullCode (32 bits)
            for (int i = 31; i >= 0; i--) {
                pattern[idx++] = 560;
                pattern[idx++] = ((fullCode >> i) & 1) == 1 ? 1690 : 560;
            }

            pattern[idx] = 560;  // Stop bit
            return pattern;
        }


    }
